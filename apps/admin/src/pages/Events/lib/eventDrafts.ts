import type { SaveEventVariables } from '@/api/events';
import { DAY_FIRST, ISO, MONTH_FIRST, parseEventDate } from '@/utils/eventDate';
import { validateUrl } from '@/utils/validateUrl';
import { ESTIMATED_DATE_NOTE } from './estimatedDateNote';

/** What one pasted line gives. `date` is "YYYY-MM-DD", or null when the line has none. */
export interface EventLine {
  name: string;
  date: string | null;
}

export interface EventDraft extends EventLine {
  key: string;
  /** Null follows the league picked for the whole list. */
  leagueId: string | null;
  /** Null follows the location picked for the whole list. */
  locationId: string | null;
  isEstimate: boolean;
  imageUrl: string;
  /** Why the last save of this event was refused. */
  saveError?: string;
}

export interface SharedPicks {
  leagueId: string;
  locationId: string;
}

const SEPARATOR = '[-–—|,:(\\t]';

// A day-first date needs a separator: "Ahon 15 December 2024" is a name, not the 15th.
const DATE_AT_END = new RegExp(
  `^(.*?)(?:(?:^|\\s|${SEPARATOR})(${MONTH_FIRST}|${ISO})|(?:^|${SEPARATOR})\\s*(${DAY_FIRST}))\\)?$`,
  'i'
);
const TRAILING_SEPARATORS = new RegExp(`(?:\\s|${SEPARATOR})+$`);

function parseEventLine(line: string): EventLine {
  const match = line.match(DATE_AT_END);
  const date = match && parseEventDate(match[2] ?? match[3]);
  return date
    ? { name: match[1].replace(TRAILING_SEPARATORS, ''), date }
    : { name: line, date: null };
}

/** One event per line; blank lines are skipped. */
export const parseEventLines = (text: string): EventLine[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseEventLine);

export interface EventDraftIssues {
  name?: string;
  league?: string;
  location?: string;
  date?: string;
  imageUrl?: string;
}

/** What still has to be fixed before the event can be saved, by field. */
export function eventDraftIssues(draft: EventDraft, shared: SharedPicks): EventDraftIssues {
  return {
    ...(!draft.name.trim() && { name: 'Name is required' }),
    ...(!(draft.leagueId ?? shared.leagueId) && { league: 'League is required' }),
    ...(!(draft.locationId ?? shared.locationId) && { location: 'Location is required' }),
    ...(!draft.date && { date: 'Date is required' }),
    ...(validateUrl(draft.imageUrl.trim()) && { imageUrl: 'This is not a link' }),
  };
}

/** Keys of the drafts whose name another draft in the list has too. */
export function repeatedEventNames(drafts: EventDraft[]): Set<string> {
  const byName = new Map<string, string[]>();
  for (const { key, name } of drafts) {
    const normalized = name.trim().toLowerCase();
    if (normalized) {
      byName.set(normalized, [...(byName.get(normalized) ?? []), key]);
    }
  }
  return new Set([...byName.values()].filter((keys) => keys.length > 1).flat());
}

export function toSaveEventVariables(draft: EventDraft, shared: SharedPicks): SaveEventVariables {
  const imageSource = draft.imageUrl.trim();
  return {
    input: {
      name: draft.name.trim(),
      date: draft.date,
      leagueId: draft.leagueId ?? shared.leagueId,
      locationId: draft.locationId ?? shared.locationId,
      isComplete: false,
      note: draft.isEstimate ? ESTIMATED_DATE_NOTE : null,
    },
    ...(imageSource && { image: { imageSource, uploaded: null } }),
  };
}
