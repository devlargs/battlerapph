import { create } from 'zustand';
import type { EventDraft, EventLine } from '../lib/eventDrafts';

interface AddEventsStore {
  /** Used by every event that has no league of its own. */
  leagueId: string;
  setLeagueId: (leagueId: string) => void;
  /** Text in the box that is not in the list yet. */
  lines: string;
  setLines: (lines: string) => void;
  drafts: EventDraft[];
  addDrafts: (events: EventLine[]) => void;
  updateDraft: (key: string, changes: Partial<EventDraft>) => void;
  removeDraft: (key: string) => void;
  reset: () => void;
}

let nextKey = 0;

const empty = { leagueId: '', lines: '', drafts: [] };

/** The events being prepared in "Add multiple"; kept in memory until saved or reloaded. */
export const useAddEvents = create<AddEventsStore>((set) => ({
  ...empty,
  setLeagueId: (leagueId) => set({ leagueId }),
  setLines: (lines) => set({ lines }),
  addDrafts: (events) =>
    set(({ drafts }) => ({
      drafts: [
        ...drafts,
        ...events.map((event) => ({
          leagueId: null,
          locationId: '',
          isEstimate: false,
          imageUrl: '',
          playlistUrl: '',
          ...event,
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
