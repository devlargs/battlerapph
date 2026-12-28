import { create } from 'zustand';
import { resizeSlots, type DraftBattle, type LineupBattle } from '../lib/lineup';

interface AddBattlesStore {
  eventId: string;
  setEventId: (eventId: string) => void;
  /** Text in the lineup box that is not in the list yet. */
  lineup: string;
  setLineup: (lineup: string) => void;
  /** Battles come from a playlist link instead of typed lines. */
  fromPlaylist: boolean;
  setFromPlaylist: (fromPlaylist: boolean) => void;
  playlistUrl: string;
  setPlaylistUrl: (playlistUrl: string) => void;
  drafts: DraftBattle[];
  addDrafts: (battles: LineupBattle[]) => void;
  updateDraft: (key: string, changes: Partial<DraftBattle>) => void;
  removeDraft: (key: string) => void;
  reset: () => void;
}

let nextKey = 0;

export const blankBattle = (): LineupBattle => ({
  type: 'ONE_VS_ONE',
  slots: resizeSlots('ONE_VS_ONE'),
});

const empty = { eventId: '', lineup: '', fromPlaylist: false, playlistUrl: '', drafts: [] };

/** The battles being prepared in "Add multiple"; kept in memory until saved or reloaded. */
export const useAddBattles = create<AddBattlesStore>((set) => ({
  ...empty,
  setEventId: (eventId) => set({ eventId }),
  setLineup: (lineup) => set({ lineup }),
  setFromPlaylist: (fromPlaylist) => set({ fromPlaylist }),
  setPlaylistUrl: (playlistUrl) => set({ playlistUrl }),
  addDrafts: (battles) =>
    set(({ drafts }) => ({
      drafts: [
        ...drafts,
        ...battles.map((battle) => ({
          winner: null,
          name: null,
          youtubeUrl: '',
          isMainEvent: false,
          ...battle,
          key: String(nextKey++),
        })),
      ],
    })),
  updateDraft: (key, changes) =>
    set(({ drafts }) => ({
      drafts: drafts.map((draft) =>
        draft.key === key ? { ...draft, saveError: undefined, ...changes } : draft
      ),
    })),
  removeDraft: (key) =>
    set(({ drafts }) => ({ drafts: drafts.filter((draft) => draft.key !== key) })),
  reset: () => set(empty),
}));
