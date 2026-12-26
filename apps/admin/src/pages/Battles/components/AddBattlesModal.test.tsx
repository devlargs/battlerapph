import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CreateBattlesVariables } from '@/api/battles';
import { fireEvent, render, screen, waitFor, within } from '@/test-utils';
import { useAddBattles } from '../store/useAddBattles';
import { AddBattlesModal } from './AddBattlesModal';

const createBattles = vi.fn();
const onClose = vi.fn();

vi.mock('@/api/battles', () => ({ useCreateBattles: () => ({ mutateAsync: createBattles }) }));

const directory = ['Plazma', 'Nasha', 'Frooz', 'Negho Gy'].map((alias) => ({
  id: alias,
  alias,
  otherAliases: [],
}));
vi.mock('@/api/emcees', () => ({
  useEmceeDirectoryQuery: () => ({ data: directory, error: null }),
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
    createBattles
      .mockReset()
      .mockImplementation(async ({ battles, onResult }: CreateBattlesVariables) =>
        battles.forEach((_battle, index) => onResult(index))
      );
    render(<AddBattlesModal opened onClose={onClose} />);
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
