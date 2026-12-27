import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Notifications, notifications } from '@mantine/notifications';
import type { CreateBattlesVariables } from '@/api/battles';
import { fireEvent, render, screen, waitFor, within } from '@/test-utils';
import { useAddBattles } from '../store/useAddBattles';
import { AddBattlesModal } from './AddBattlesModal';

const createBattles = vi.fn();
const onClose = vi.fn();

vi.mock('@/api/battles', () => ({ useCreateBattles: () => ({ mutateAsync: createBattles }) }));

const toEntry = (alias: string) => ({ id: alias, alias, otherAliases: [] });
const initialDirectory = ['Plazma', 'Nasha', 'Frooz', 'Negho Gy', 'Josh G', 'joshG'].map(toEntry);
let directory = initialDirectory;
const saveEmcee = vi.fn();
vi.mock('@/api/emcees', () => ({
  useEmceeDirectoryQuery: () => ({ data: directory, error: null }),
  useSaveEmcee: () => ({ mutateAsync: saveEmcee }),
}));

vi.mock('@/components/@lib/select/EventSelect/EventSelect', () => ({
  EventSelect: ({ onChange, error }: { onChange: (value: string) => void; error?: string }) => (
    <button type="button" onClick={() => onChange('evt_1')}>
      Event {error}
    </button>
  ),
}));

const paste = async (text: string) => {
  fireEvent.change(await screen.findByLabelText('Lineup'), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: /to the list/ }));
};
const row = (number: number) => within(screen.getByRole('group', { name: `Battle ${number}` }));
const create = () => fireEvent.click(screen.getByRole('button', { name: /^Create/ }));

describe('AddBattlesModal', () => {
  beforeEach(() => {
    useAddBattles.setState(useAddBattles.getInitialState(), true);
    onClose.mockReset();
    directory = initialDirectory;
    saveEmcee.mockReset().mockImplementation(async ({ input }: { input: { alias: string } }) => {
      await Promise.resolve();
      directory = [...directory, toEntry(input.alias)];
    });
    createBattles
      .mockReset()
      .mockImplementation(async ({ battles, onResult }: CreateBattlesVariables) =>
        battles.forEach((_battle, index) => onResult(index))
      );
    notifications.clean();
    render(
      <>
        <Notifications />
        <AddBattlesModal opened onClose={onClose} />
      </>
    );
  });

  it('creates every pasted battle under the event, then closes empty', async () => {
    await paste('Day One\nPLAZMA vs NASHA\nFROOZ vs NEGHOGY');
    expect(screen.getByLabelText('Lineup')).toHaveValue('Day One');
    expect(screen.getByText(/^Not added/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Event/ }));
    fireEvent.click(row(1).getByRole('radio', { name: 'Nasha' }));
    fireEvent.click(row(2).getByRole('radio', { name: 'Promo' }));
    create();

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    const { battles } = createBattles.mock.calls[0][0] as CreateBattlesVariables;
    expect(battles).toMatchObject([
      {
        input: { name: 'Plazma vs Nasha', eventId: 'evt_1', promo: false, noVideoYet: true },
        emceeIds: ['Plazma', 'Nasha'],
        winnerIds: ['Nasha'],
      },
      { input: { name: 'Frooz vs Negho Gy', promo: true }, winnerIds: [] },
    ]);
    expect(useAddBattles.getState().drafts).toEqual([]);
  });

  it('saves nothing while details are missing, and says where', async () => {
    await paste('Plazma vs Somebody');
    expect(row(1).getByText(/“Somebody” not matched/)).toBeInTheDocument();
    create();
    expect(await row(1).findByText('Pick the winner, or Promo')).toBeInTheDocument();
    expect(row(1).getByText('Pick every emcee')).toBeInTheDocument();
    expect(screen.getByText(/Pick the event of these battles/)).toBeInTheDocument();
    expect(createBattles).not.toHaveBeenCalled();
  });

  it('adds a missing emcee once and matches it in every battle', async () => {
    await paste('Plazma vs New Guy\nNEWGUY vs Nasha');
    fireEvent.click(row(1).getByRole('button', { name: 'Add Emcee New Guy' }));
    expect(row(2).getByRole('button', { name: 'Add Emcee NEWGUY' })).toBeDisabled();

    await waitFor(() => expect(screen.queryByText(/not matched/)).not.toBeInTheDocument());
    expect(saveEmcee).toHaveBeenCalledTimes(1);
    expect(saveEmcee).toHaveBeenCalledWith({ input: { alias: 'New Guy', isComplete: false } });
    expect(screen.queryByRole('button', { name: /^Add Emcee/ })).not.toBeInTheDocument();
    expect(row(2).getByLabelText('Battle name')).toHaveValue('New Guy vs Nasha');
    expect(createBattles).not.toHaveBeenCalled();
  });

  it('keeps the button and shows the reason when the emcee is refused', async () => {
    saveEmcee.mockRejectedValue({ code: '42501' });
    await paste('Plazma vs New Guy');
    fireEvent.click(row(1).getByRole('button', { name: 'Add Emcee New Guy' }));

    expect(await screen.findByText('You do not have permission to do that.')).toBeInTheDocument();
    expect(row(1).getByRole('button', { name: 'Add Emcee New Guy' })).toBeEnabled();
    expect(row(1).getByText(/“New Guy” not matched/)).toBeInTheDocument();
  });

  it('offers no new emcee for a name that fits several', async () => {
    await paste('Plazma vs JOSHG');
    expect(row(1).getByText(/“JOSHG” fits several emcees/)).toBeInTheDocument();
    expect(row(1).queryByRole('button', { name: /^Add Emcee/ })).not.toBeInTheDocument();
  });

  it('keeps only the refused battle, with its reason', async () => {
    createBattles.mockImplementation(async ({ onResult }: CreateBattlesVariables) => {
      onResult(0, { message: 'battle_name_taken: Plazma vs Nasha already exists' });
      onResult(1);
    });
    await paste('Plazma vs Nasha\nFrooz vs Negho Gy');
    fireEvent.click(screen.getByRole('button', { name: /^Event/ }));
    fireEvent.click(row(1).getByRole('radio', { name: 'Plazma' }));
    fireEvent.click(row(2).getByRole('radio', { name: 'Frooz' }));
    create();

    expect(
      await screen.findByText('Not saved: A battle with that name already exists.')
    ).toBeInTheDocument();
    expect(screen.getAllByRole('group', { name: /^Battle/ })).toHaveLength(1);
    expect(screen.getByLabelText('Battle name')).toHaveValue('Plazma vs Nasha');
    expect(onClose).not.toHaveBeenCalled();
  });
});
