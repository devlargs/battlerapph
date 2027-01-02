import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ModalsProvider } from '@mantine/modals';
import { Notifications, notifications } from '@mantine/notifications';
import type { CreateBattlesVariables } from '@/api/battles';
import { useVideoPlayer } from '@/store/useVideoPlayer';
import { fireEvent, render, screen, waitFor, within } from '@/test-utils';
import { blankBattle, useAddBattles } from '../store/useAddBattles';
import { AddBattlesModal } from './AddBattlesModal';

const createBattles = vi.fn();
const onClose = vi.fn();

const readPlaylist = vi.fn();
let eventBattles: { name: string; isMainEvent: boolean }[] = [];
vi.mock('@/api/battles', () => ({
  useCreateBattles: () => ({ mutateAsync: createBattles }),
  useEventBattlesQuery: () => ({ data: eventBattles }),
  useReadPlaylist: () => ({ mutateAsync: readPlaylist, isPending: false }),
}));

let eventPlaylist: string | null = null;
vi.mock('@/api/events', () => ({
  useEventQuery: (id: string) => ({
    data: id
      ? {
          id,
          name: 'Ahon 1',
          image: 'https://example.com/a.webp',
          cardImage: null,
          youtubePlaylistUrl: eventPlaylist,
        }
      : undefined,
  }),
}));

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
    useVideoPlayer.setState({ video: null });
    onClose.mockReset();
    readPlaylist.mockReset();
    eventBattles = [];
    eventPlaylist = null;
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
      <ModalsProvider>
        <Notifications />
        <AddBattlesModal opened onClose={onClose} />
      </ModalsProvider>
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

    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 3000 });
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

  it('shows the poster of the picked event', async () => {
    expect(screen.queryByRole('img', { name: /^Poster/ })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /^Event/ }));
    expect(screen.getByRole('img', { name: 'Poster of Ahon 1' })).toBeInTheDocument();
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

  const addAllButton = () => screen.queryByRole('button', { name: /^Add \d+ new emcees?$/ });

  it('adds every new name at once after confirming', async () => {
    await paste('NewOne vs Plazma\nNewTwo vs new one\nJOSHG vs Nasha');
    fireEvent.click(addAllButton()!);
    const dialog = within(await screen.findByRole('dialog', { name: 'Add 2 new emcees?' }));
    expect(dialog.getByText('NewOne')).toBeInTheDocument();
    expect(dialog.getByText('NewTwo')).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Add 2 new emcees' }));

    await waitFor(() => expect(screen.queryByText(/not matched/)).not.toBeInTheDocument());
    expect(saveEmcee.mock.calls.map(([{ input }]) => input)).toEqual([
      { alias: 'NewOne', isComplete: false },
      { alias: 'NewTwo', isComplete: false },
    ]);
    await waitFor(() => expect(addAllButton()).not.toBeInTheDocument());
    expect(screen.getByText('2 new emcees added to the emcees')).toBeInTheDocument();
    expect(row(2).getByLabelText('Battle name')).toHaveValue('NewTwo vs NewOne');
    expect(createBattles).not.toHaveBeenCalled();
  });

  it('adds nothing when the confirmation is cancelled', async () => {
    await paste('NewOne vs Plazma');
    fireEvent.click(addAllButton()!);
    const dialog = within(await screen.findByRole('dialog', { name: 'Add 1 new emcee?' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog', { name: /new emcee/ })).toBeNull());
    expect(saveEmcee).not.toHaveBeenCalled();
    expect(row(1).getByText(/“NewOne” not matched/)).toBeInTheDocument();
  });

  it('keeps adding the others when one new name is refused', async () => {
    saveEmcee.mockImplementation(async ({ input }: { input: { alias: string } }) => {
      if (input.alias === 'NewTwo') throw Object.assign(new Error('denied'), { code: '42501' });
      directory = [...directory, toEntry(input.alias)];
    });
    await paste('NewOne vs NewTwo\nNewThree vs Plazma');
    fireEvent.click(addAllButton()!);
    const dialog = within(await screen.findByRole('dialog', { name: 'Add 3 new emcees?' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Add 3 new emcees' }));

    expect(
      await screen.findByText(
        '2 new emcees added. Not added: NewTwo: You do not have permission to do that.'
      )
    ).toBeInTheDocument();
    expect(saveEmcee).toHaveBeenCalledTimes(3);
    expect(row(1).getByText(/“NewTwo” not matched/)).toBeInTheDocument();
    await waitFor(() => expect(addAllButton()).toHaveTextContent('Add 1 new emcee'));
  });

  it('offers no new emcee for a name that fits several', async () => {
    await paste('Plazma vs JOSHG');
    expect(row(1).getByText(/“JOSHG” fits several emcees/)).toBeInTheDocument();
    expect(row(1).queryByRole('button', { name: /^Add Emcee/ })).not.toBeInTheDocument();
    expect(addAllButton()).not.toBeInTheDocument();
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
    // The created one is marked while it leaves, and nothing can be saved again until it is gone.
    expect(row(2).getByText('Created')).toBeInTheDocument();
    expect(row(1).queryByText('Created')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Create/ })).toBeDisabled();
    await waitFor(() => expect(screen.getAllByRole('group', { name: /^Battle/ })).toHaveLength(1), {
      timeout: 3000,
    });
    await waitFor(() => expect(screen.getByRole('button', { name: /^Create/ })).toBeEnabled());
    expect(screen.getByLabelText('Battle name')).toHaveValue('Plazma vs Nasha');
    expect(onClose).not.toHaveBeenCalled();
  });

  const enterPlaylist = async (link: string) => {
    fireEvent.click(await screen.findByRole('switch', { name: 'Add from video playlist' }));
    fireEvent.change(screen.getByLabelText('Playlist link'), { target: { value: link } });
    fireEvent.click(screen.getByRole('button', { name: 'Get battles' }));
  };

  it('fills the list from a playlist and names the videos left out', async () => {
    readPlaylist.mockResolvedValue({
      title: 'KALAYAAN 2',
      videos: [
        { id: 'aaaaaaaaaaa', title: 'Motus Battle - Plazma vs Nasha' },
        { id: 'bbbbbbbbbbb', title: 'Motus Battle - Trailer' },
        { id: 'ccccccccccc', title: 'Motus Battle - Frooz VS Negho Gy' },
      ],
      usedIds: new Set(['ccccccccccc']),
    });
    await enterPlaylist('https://www.youtube.com/watch?v=aaaaaaaaaaa&list=PL1234567890');

    expect(await screen.findByText('KALAYAAN 2: 1 battle added to the list')).toBeInTheDocument();
    expect(readPlaylist).toHaveBeenCalledWith('PL1234567890');
    expect(screen.getByText('Motus Battle - Trailer (not a battle)')).toBeInTheDocument();
    expect(screen.getByText(/Frooz VS Negho Gy \(already on the site\)/)).toBeInTheDocument();
    expect(row(1).getByLabelText('Battle name')).toHaveValue('Plazma vs Nasha');
    expect(row(1).getByRole('link')).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=aaaaaaaaaaa'
    );
    expect(createBattles).not.toHaveBeenCalled();
  });

  it("fills an empty playlist field with the event's playlist", async () => {
    eventPlaylist = 'https://www.youtube.com/playlist?list=PLevent12345';
    fireEvent.click(await screen.findByRole('switch', { name: 'Add from video playlist' }));
    expect(screen.getByLabelText('Playlist link')).toHaveValue('');

    fireEvent.click(screen.getByRole('button', { name: /^Event/ }));
    expect(await screen.findByLabelText('Playlist link')).toHaveValue(eventPlaylist);
    expect(readPlaylist).not.toHaveBeenCalled();
  });

  it('keeps a typed playlist link when the event has another', async () => {
    eventPlaylist = 'https://www.youtube.com/playlist?list=PLevent12345';
    fireEvent.click(await screen.findByRole('switch', { name: 'Add from video playlist' }));
    fireEvent.change(screen.getByLabelText('Playlist link'), {
      target: { value: 'https://www.youtube.com/playlist?list=PLtyped12345' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Event/ }));
    expect(screen.getByLabelText('Playlist link')).toHaveValue(
      'https://www.youtube.com/playlist?list=PLtyped12345'
    );
  });

  it('keeps the playlist link and says why it cannot be read', async () => {
    readPlaylist.mockRejectedValue(new Error('That playlist is private or does not exist.'));
    await enterPlaylist('https://www.youtube.com/playlist?list=PL1234567890');
    expect(
      await screen.findByText('That playlist is private or does not exist.')
    ).toBeInTheDocument();

    const field = screen.getByLabelText('Playlist link');
    expect(field).toHaveValue('https://www.youtube.com/playlist?list=PL1234567890');
    fireEvent.change(field, { target: { value: 'KALAYAAN 2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Get battles' }));
    expect(await screen.findByText('This is not a YouTube playlist link')).toBeInTheDocument();
    expect(readPlaylist).toHaveBeenCalledTimes(1);
  });

  it('turns an entered link into one that plays, and back into a field', async () => {
    await paste('Plazma vs Nasha');
    const field = row(1).getByLabelText(/^YouTube link/);
    fireEvent.change(field, { target: { value: 'https://vimeo.com/123' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(row(1).getByText('This is not a YouTube video link')).toBeInTheDocument();

    fireEvent.change(field, { target: { value: 'https://youtu.be/aaaaaaaaaaa' } });
    expect(row(1).queryByRole('link')).not.toBeInTheDocument();
    fireEvent.keyDown(field, { key: 'Enter' });
    const link = row(1).getByRole('link');
    expect(link).toHaveFocus();
    fireEvent.click(link);
    expect(useVideoPlayer.getState().video).toEqual({
      videoId: 'aaaaaaaaaaa',
      title: 'Plazma vs Nasha',
    });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(row(1).getByRole('button', { name: 'Change the YouTube link of battle 1' }));
    expect(row(1).getByLabelText(/^YouTube link/)).toHaveValue('https://youtu.be/aaaaaaaaaaa');
  });

  it('offers the main event on one battle at a time and saves it', async () => {
    await paste('Plazma vs Nasha\nFrooz vs Negho Gy');
    fireEvent.click(row(2).getByRole('switch', { name: 'Main event' }));
    expect(row(1).queryByRole('switch')).not.toBeInTheDocument();
    fireEvent.click(row(2).getByRole('switch', { name: 'Main event' }));
    fireEvent.click(row(1).getByRole('switch', { name: 'Main event' }));
    expect(row(2).queryByRole('switch')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Event/ }));
    fireEvent.click(row(1).getByRole('radio', { name: 'Plazma' }));
    fireEvent.click(row(2).getByRole('radio', { name: 'Frooz' }));
    create();
    await waitFor(() => expect(createBattles).toHaveBeenCalled());
    const { battles } = createBattles.mock.calls[0][0] as CreateBattlesVariables;
    expect(battles.map(({ input }) => input.isMainEvent)).toEqual([true, false]);
  });

  it('offers no main event when the event has one, except to the battle replacing it', async () => {
    await paste('Plazma vs Nasha\nFrooz vs Negho Gy');
    fireEvent.click(row(1).getByRole('switch', { name: 'Main event' }));
    eventBattles = [{ name: 'Loonie vs Abra', isMainEvent: true }];
    fireEvent.click(screen.getByRole('button', { name: /^Event/ }));

    expect(await screen.findByText(/^Main event: Loonie vs Abra/)).toBeInTheDocument();
    expect(row(1).getByText('Replaces Loonie vs Abra')).toBeInTheDocument();
    fireEvent.click(row(1).getByRole('switch', { name: /^Main event/ }));
    expect(row(1).queryByRole('switch')).not.toBeInTheDocument();
    expect(row(2).queryByRole('switch')).not.toBeInTheDocument();
  });
});

describe('AddBattlesModal opened for an event', () => {
  it('picks the given event and keeps the list already prepared', () => {
    useAddBattles.setState(useAddBattles.getInitialState(), true);
    useAddBattles.getState().addDrafts([blankBattle()]);
    render(
      <ModalsProvider>
        <AddBattlesModal opened eventId="evt_9" onClose={onClose} />
      </ModalsProvider>
    );
    expect(useAddBattles.getState().eventId).toBe('evt_9');
    expect(useAddBattles.getState().drafts).toHaveLength(1);
  });
});
