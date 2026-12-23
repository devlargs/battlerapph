import type { BattlesSortOption, EmceesSortOption, EventsSortOption } from '@battlerapph/data';

type Param = string | string[] | undefined;

export function firstParam(value: Param): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export function parseStartTime(value: Param): number | null {
  const raw = firstParam(value).trim();
  if (raw === '') return null;
  const seconds = Number.parseInt(raw, 10);
  return Number.isNaN(seconds) || seconds < 0 ? null : seconds;
}

function pick<T extends string>(value: Param, allowed: readonly T[], fallback: T): T {
  const raw = firstParam(value);
  return allowed.find((option) => option === raw) ?? fallback;
}

export const BATTLE_SORTS: readonly { value: BattlesSortOption; label: string }[] = [
  { value: 'highest_viewed', label: 'Most viewed' },
  { value: 'recent', label: 'Most recent' },
];

export const EMCEE_SORTS: readonly { value: EmceesSortOption; label: string }[] = [
  { value: 'alias_asc', label: 'A → Z' },
  { value: 'alias_desc', label: 'Z → A' },
];

export const EVENT_SORTS: readonly { value: EventsSortOption; label: string }[] = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'date_asc', label: 'Oldest first' },
  { value: 'name_asc', label: 'A → Z' },
  { value: 'name_desc', label: 'Z → A' },
];

const values = <T extends string>(options: readonly { value: T }[]) => options.map((o) => o.value);

export type ListParams = { q?: Param; sort?: Param; league?: Param };

export function parseBattlesParams(params: ListParams) {
  return {
    q: firstParam(params.q),
    sort: pick(params.sort, values(BATTLE_SORTS), 'highest_viewed'),
  };
}

export function parseEmceesParams(params: ListParams) {
  return {
    q: firstParam(params.q),
    sort: pick(params.sort, values(EMCEE_SORTS), 'alias_asc'),
  };
}

export function parseEventsParams(params: ListParams) {
  return {
    q: firstParam(params.q),
    sort: pick(params.sort, values(EVENT_SORTS), 'date_desc'),
    league: firstParam(params.league),
  };
}
