import {
  battleNameFromTitle,
  extractYoutubeVideoId,
  youtubeWatchUrl,
  type BattleType,
} from '@battlerapph/utils';
import type { PlaylistVideo, SaveBattleVariables } from '@/api/battles';
import type { EmceeDirectoryEntry, EmceeOption } from '@/api/emcees';

/** Emcees per side of each format. */
const SIDES: Record<BattleType, number[]> = {
  ONE_VS_ONE: [1, 1],
  ONE_VS_ONE_VS_ONE: [1, 1, 1],
  TWO_VS_TWO: [2, 2],
  THREE_VS_THREE: [3, 3],
  FIVE_VS_FIVE: [5, 5],
  ROYAL_RUMBLE: [1, 1, 1, 1, 1],
};

export const PROMO = 'promo';

export const NOT_A_VIDEO_LINK = 'This is not a YouTube video link';

export interface DraftSlot {
  /** The emcee picked by hand; otherwise `typed` is matched. */
  emceeId: string | null;
  /** The name as pasted. */
  typed: string;
}

export interface DraftBattle {
  key: string;
  type: BattleType;
  /** Emcees in battle order, side after side. */
  slots: DraftSlot[];
  /** Index of the winning side, or `PROMO`. */
  winner: string | null;
  /** Null while the name follows the lineup. */
  name: string | null;
  youtubeUrl: string;
  isMainEvent: boolean;
  /** Why the last save was refused. */
  saveError?: string;
}

export type LineupBattle = Pick<DraftBattle, 'type' | 'slots'> &
  Partial<Pick<DraftBattle, 'name' | 'youtubeUrl'>>;

const emptySlot = (): DraftSlot => ({ emceeId: null, typed: '' });

const slotCount = (type: BattleType) => SIDES[type].reduce((total, size) => total + size, 0);

/** Keeps the emcees that still fit the format. */
export const resizeSlots = (type: BattleType, slots: DraftSlot[] = []): DraftSlot[] =>
  Array.from({ length: slotCount(type) }, (_, index) => slots[index] ?? emptySlot());

/** Slot indexes of each side. */
export const sideSlots = (type: BattleType): number[][] => {
  let next = 0;
  return SIDES[type].map((size) => Array.from({ length: size }, () => next++));
};

/** Reads one battle per line; lines that are not a battle come back in `rest`. */
export function parseLineup(text: string): { battles: LineupBattle[]; rest: string[] } {
  const battles: LineupBattle[] = [];
  const rest: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const sides = line
      .replace(/^\s*(?:\d+[.)]|[-•*])\s+/, '')
      .split(/\s+(?:vs\.?|versus)\s+/i)
      .map((side) =>
        side
          .split(/[/&,+]/)
          .map((name) => name.trim())
          .filter(Boolean)
      );
    const shape = sides.map((side) => side.length).join();
    const type = (Object.keys(SIDES) as BattleType[]).find((key) => SIDES[key].join() === shape);
    if (type) {
      battles.push({ type, slots: sides.flat().map((typed) => ({ emceeId: null, typed })) });
    } else {
      rest.push(line.trim());
    }
  }
  return { battles, rest };
}

export interface LeftOutVideo extends PlaylistVideo {
  reason: 'not a battle' | 'already on the site' | 'already in the list';
}

const isBattleTitle = (title: string) => /(^|\s)vs\.?(\s|$)/i.test(title);

/** The battles among a playlist's videos, in order, and the videos that are not added. */
export function playlistBattles(
  videos: PlaylistVideo[],
  usedIds: Set<string>,
  drafts: Pick<DraftBattle, 'youtubeUrl'>[]
): { battles: LineupBattle[]; leftOut: LeftOutVideo[] } {
  const listed = new Set(drafts.map((draft) => extractYoutubeVideoId(draft.youtubeUrl)));
  const battles: LineupBattle[] = [];
  const leftOut: LeftOutVideo[] = [];
  for (const video of videos) {
    const reason = !isBattleTitle(video.title)
      ? 'not a battle'
      : usedIds.has(video.id)
        ? 'already on the site'
        : listed.has(video.id)
          ? 'already in the list'
          : null;
    if (reason) {
      leftOut.push({ ...video, reason });
      continue;
    }
    listed.add(video.id);
    const shortName = battleNameFromTitle(video.title);
    const name = isBattleTitle(shortName) ? shortName : video.title;
    const [battle] = parseLineup(name).battles;
    battles.push({
      ...(battle ?? { type: 'ONE_VS_ONE', slots: resizeSlots('ONE_VS_ONE'), name }),
      youtubeUrl: youtubeWatchUrl(video.id),
    });
  }
  return { battles, leftOut };
}

const normalizeName = (name: string) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

export type MatchEmcees = (slot: DraftSlot) => EmceeOption[];
export type FindEmcee = (slot: DraftSlot) => EmceeOption | undefined;

/** Lists the emcees a slot can mean: the picked one, or every one its typed name fits. */
export function createEmceeMatcher(directory: EmceeDirectoryEntry[]): MatchEmcees {
  const byId = new Map(directory.map((emcee) => [emcee.id, emcee]));
  const index = (keysOf: (emcee: EmceeDirectoryEntry) => string[]) => {
    const found = new Map<string, Set<string>>();
    for (const emcee of directory) {
      for (const key of keysOf(emcee)) {
        if (key) found.set(key, (found.get(key) ?? new Set()).add(emcee.id));
      }
    }
    return found;
  };
  const exact = index((emcee) => [emcee.alias]);
  const aliases = index((emcee) => [normalizeName(emcee.alias)]);
  const others = index((emcee) => emcee.otherAliases.map(normalizeName));

  return ({ emceeId, typed }) => {
    const key = normalizeName(typed);
    const ids = emceeId
      ? [emceeId]
      : (exact.get(typed) ?? aliases.get(key) ?? others.get(key) ?? []);
    return [...ids].flatMap((id) => byId.get(id) ?? []);
  };
}

/** Finds a slot's emcee; a typed name that fits several emcees finds none. */
export function createEmceeFinder(
  directory: EmceeDirectoryEntry[],
  matchEmcees: MatchEmcees = createEmceeMatcher(directory)
): FindEmcee {
  return (slot) => {
    const matches = matchEmcees(slot);
    return matches.length === 1 ? matches[0] : undefined;
  };
}

/**
 * The typed names in the list that match no emcee, once each (ignoring case, spaces and
 * punctuation, first spelling kept), in list order. Names that fit several emcees are left out.
 */
export function unknownNames(drafts: Pick<DraftBattle, 'slots'>[], match: MatchEmcees): string[] {
  const names = new Map<string, string>();
  for (const { slots } of drafts) {
    for (const slot of slots) {
      const key = normalizeName(slot.typed);
      if (!slot.emceeId && key && !names.has(key) && match(slot).length === 0) {
        names.set(key, slot.typed.trim());
      }
    }
  }
  return [...names.values()];
}

const slotLabel = (slot: DraftSlot, find: FindEmcee) => find(slot)?.alias ?? slot.typed;

/** Each side's emcees, for example `['Loonie/Abra', 'Shehyee/Smugglaz']`. */
export const sideLabels = ({ type, slots }: LineupBattle, find: FindEmcee): string[] =>
  sideSlots(type).map((side) =>
    side
      .map((index) => slotLabel(slots[index], find))
      .filter(Boolean)
      .join('/')
  );

export function draftName(draft: DraftBattle, find: FindEmcee): string {
  if (draft.name !== null) return draft.name;
  return draft.slots.every((slot) => slotLabel(slot, find))
    ? sideLabels(draft, find).join(' vs ')
    : '';
}

export interface DraftIssues {
  emcees?: string;
  winner?: string;
  name?: string;
  youtubeUrl?: string;
}

export function draftIssues(draft: DraftBattle, find: FindEmcee): DraftIssues {
  const issues: DraftIssues = {};
  const ids = draft.slots.map((slot) => find(slot)?.id);
  if (ids.some((id) => !id)) {
    issues.emcees = 'Pick every emcee';
  } else if (new Set(ids).size !== ids.length) {
    issues.emcees = 'An emcee appears twice in this battle';
  }
  if (draft.winner === null) issues.winner = 'Pick the winner, or Promo';
  if (!draftName(draft, find).trim()) issues.name = 'Enter a name';
  if (draft.youtubeUrl.trim() && !extractYoutubeVideoId(draft.youtubeUrl)) {
    issues.youtubeUrl = NOT_A_VIDEO_LINK;
  }
  return issues;
}

/** Keys of the battles whose name another battle in the list already uses. */
export function repeatedNameKeys(drafts: DraftBattle[], find: FindEmcee): Set<string> {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const draft of drafts) {
    const name = draftName(draft, find).trim().toLowerCase();
    if (name && seen.has(name)) repeated.add(draft.key);
    seen.add(name);
  }
  return repeated;
}

/** Only for a battle without issues. */
export function toSaveVariables(
  draft: DraftBattle,
  eventId: string,
  find: FindEmcee
): SaveBattleVariables {
  const emceeIds = draft.slots.map((slot) => find(slot)!.id);
  const promo = draft.winner === PROMO;
  const videoId = extractYoutubeVideoId(draft.youtubeUrl);
  return {
    input: {
      name: draftName(draft, find),
      type: draft.type,
      promo,
      eventId,
      youtubeVideoUrls: videoId ? [youtubeWatchUrl(videoId)] : [],
      noVideoYet: !videoId,
      isComplete: false,
      isMainEvent: draft.isMainEvent,
    },
    emceeIds,
    winnerIds: promo
      ? []
      : sideSlots(draft.type)[Number(draft.winner)].map((index) => emceeIds[index]),
  };
}
