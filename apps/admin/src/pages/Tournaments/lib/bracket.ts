import type { BattleType } from '@/types/database';

export type Side = 1 | 2;

export interface BracketMatch {
  round: number;
  position: number;
  battleId: string | null;
  winnerSide: Side | null;
}

export interface BracketEntrant {
  emceeId: string;
  position: number;
  side: Side;
  slot: number;
}

export const TOURNAMENT_TYPES = ['ONE_VS_ONE', 'TWO_VS_TWO'] as const;
export const TOURNAMENT_SIZES = [4, 8, 16, 32] as const;

export const teamSize = (type: BattleType) => (type === 'TWO_VS_TWO' ? 2 : 1);

export const roundCount = (size: number) => Math.round(Math.log2(size));

export function roundName(round: number, size: number): string {
  const fromEnd = roundCount(size) - round;
  if (fromEnd === 0) return 'Finals';
  if (fromEnd === 1) return 'Semifinals';
  if (fromEnd === 2) return 'Quarterfinals';
  if (round === 1 && size === 16) return 'Elimination';
  return `Round of ${size / 2 ** (round - 1)}`;
}

const key = (round: number, position: number) => `${round}:${position}`;

export function indexMatches(matches: BracketMatch[]) {
  return new Map(matches.map((match) => [key(match.round, match.position), match]));
}

/**
 * The emcees on one side of a match: stored for the opening round, otherwise the
 * winning side of the match that feeds it (matches 2p-1 and 2p of the round before).
 * Empty while the side is not known yet. Mirrors `tournament_side_emcees`.
 */
export function sideEmcees(
  matches: Map<string, BracketMatch>,
  entrants: BracketEntrant[],
  round: number,
  position: number,
  side: Side
): string[] {
  if (round <= 1) {
    return entrants
      .filter((entrant) => entrant.position === position && entrant.side === side)
      .sort((a, b) => a.slot - b.slot || a.emceeId.localeCompare(b.emceeId))
      .map((entrant) => entrant.emceeId);
  }
  const feeder = 2 * position - 1 + (side - 1);
  const won = matches.get(key(round - 1, feeder))?.winnerSide;
  return won ? sideEmcees(matches, entrants, round - 1, feeder, won) : [];
}

export function matchSides(
  matches: Map<string, BracketMatch>,
  entrants: BracketEntrant[],
  round: number,
  position: number
): [string[], string[]] {
  return [
    sideEmcees(matches, entrants, round, position, 1),
    sideEmcees(matches, entrants, round, position, 2),
  ];
}

/** The final's winning side, or null while undecided. */
export function champion(
  matches: Map<string, BracketMatch>,
  entrants: BracketEntrant[],
  size: number
): string[] | null {
  const rounds = roundCount(size);
  const final = matches.get(key(rounds, 1));
  if (!final?.winnerSide) return null;
  const emcees = sideEmcees(matches, entrants, rounds, 1, final.winnerSide);
  return emcees.length ? emcees : null;
}

/** The match fed by this one, or null for the final. */
export function nextMatch(
  matches: Map<string, BracketMatch>,
  round: number,
  position: number,
  size: number
): BracketMatch | null {
  if (round >= roundCount(size)) return null;
  return matches.get(key(round + 1, Math.ceil(position / 2))) ?? null;
}

/** A match is locked once the match it feeds has a battle or a winner. */
export function isLocked(
  matches: Map<string, BracketMatch>,
  round: number,
  position: number,
  size: number
): boolean {
  const next = nextMatch(matches, round, position, size);
  return Boolean(next && (next.battleId || next.winnerSide));
}

/** The side holding every one of a battle's winners, or null (no result, or it fits neither). */
export function battleResultSide(winnerIds: string[], sides: [string[], string[]]): Side | null {
  if (winnerIds.length === 0) return null;
  if (winnerIds.every((id) => sides[0].includes(id))) return 1;
  if (winnerIds.every((id) => sides[1].includes(id))) return 2;
  return null;
}

/** True when the bound battle has a result and it disagrees with the match winner. */
export function disagreesWithBattle(
  winnerSide: Side | null,
  winnerIds: string[] | undefined,
  sides: [string[], string[]]
): boolean {
  if (!winnerIds || winnerIds.length === 0) return false;
  const result = battleResultSide(winnerIds, sides);
  return result !== winnerSide;
}

/** Same emcees, ignoring order. */
export function sameEmcees(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}
