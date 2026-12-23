export type BracketSide = 1 | 2;

export type BracketHalf = 'left' | 'right' | 'final';

export interface BracketMatch {
  round: number;
  position: number;
  battleId: string | null;
  winnerSide: BracketSide | null;
}

export interface BracketEntrant {
  emceeId: string;
  position: number;
  side: BracketSide;
  slot: number;
}

export interface BracketColumn {
  round: number;
  positions: number[];
}

export interface BracketColumns {
  left: BracketColumn[];
  right: BracketColumn[];
  final: number;
}

export type BracketMatchIndex = Map<string, BracketMatch>;

const matchKey = (round: number, position: number) => `${round}:${position}`;

export const roundCount = (size: number) => Math.round(Math.log2(size));

export function roundName(round: number, size: number): string {
  const fromEnd = roundCount(size) - round;
  if (fromEnd === 0) return 'Finals';
  if (fromEnd === 1) return 'Semifinals';
  if (fromEnd === 2) return 'Quarterfinals';
  if (round === 1 && size === 16) return 'Elimination';
  return `Round of ${size / 2 ** (round - 1)}`;
}

export const matchesInRound = (round: number, size: number) => size / 2 ** round;

export function indexMatches(matches: BracketMatch[]): BracketMatchIndex {
  return new Map(matches.map((match) => [matchKey(match.round, match.position), match]));
}

export function findMatch(
  matches: BracketMatchIndex,
  round: number,
  position: number,
): BracketMatch | undefined {
  return matches.get(matchKey(round, position));
}

export function sideEmcees(
  matches: BracketMatchIndex,
  entrants: BracketEntrant[],
  round: number,
  position: number,
  side: BracketSide,
): string[] {
  if (round <= 1) {
    return entrants
      .filter((entrant) => entrant.position === position && entrant.side === side)
      .sort((a, b) => a.slot - b.slot || a.emceeId.localeCompare(b.emceeId))
      .map((entrant) => entrant.emceeId);
  }
  const feeder = 2 * position - 1 + (side - 1);
  const won = findMatch(matches, round - 1, feeder)?.winnerSide;
  return won ? sideEmcees(matches, entrants, round - 1, feeder, won) : [];
}

export function matchSides(
  matches: BracketMatchIndex,
  entrants: BracketEntrant[],
  round: number,
  position: number,
): [string[], string[]] {
  return [
    sideEmcees(matches, entrants, round, position, 1),
    sideEmcees(matches, entrants, round, position, 2),
  ];
}

export function champion(
  matches: BracketMatchIndex,
  entrants: BracketEntrant[],
  size: number,
): string[] | null {
  const rounds = roundCount(size);
  const final = findMatch(matches, rounds, 1);
  if (!final?.winnerSide) return null;
  const emcees = sideEmcees(matches, entrants, rounds, 1, final.winnerSide);
  return emcees.length ? emcees : null;
}

export function nextMatch(
  matches: BracketMatchIndex,
  round: number,
  position: number,
  size: number,
): BracketMatch | null {
  if (round >= roundCount(size)) return null;
  return findMatch(matches, round + 1, Math.ceil(position / 2)) ?? null;
}

export function isLocked(
  matches: BracketMatchIndex,
  round: number,
  position: number,
  size: number,
): boolean {
  const next = nextMatch(matches, round, position, size);
  return Boolean(next && (next.battleId || next.winnerSide));
}

export function battleResultSide(
  winnerIds: string[],
  sides: [string[], string[]],
): BracketSide | null {
  if (winnerIds.length === 0) return null;
  if (winnerIds.every((id) => sides[0].includes(id))) return 1;
  if (winnerIds.every((id) => sides[1].includes(id))) return 2;
  return null;
}

export function disagreesWithBattle(
  winnerSide: BracketSide | null,
  winnerIds: string[] | undefined,
  sides: [string[], string[]],
): boolean {
  if (!winnerIds || winnerIds.length === 0) return false;
  return battleResultSide(winnerIds, sides) !== winnerSide;
}

export function sameEmcees(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

export function bracketHalf(round: number, position: number, size: number): BracketHalf {
  if (round >= roundCount(size)) return 'final';
  return position <= matchesInRound(round, size) / 2 ? 'left' : 'right';
}

export const bracketHalfLabel = (half: BracketHalf) =>
  half === 'final' ? 'Finals' : half === 'left' ? 'Left bracket' : 'Right bracket';

export function bracketColumns(size: number): BracketColumns {
  const rounds = roundCount(size);
  const left: BracketColumn[] = [];
  const right: BracketColumn[] = [];
  for (let round = 1; round < rounds; round += 1) {
    const half = matchesInRound(round, size) / 2;
    left.push({ round, positions: Array.from({ length: half }, (_, index) => index + 1) });
    right.push({ round, positions: Array.from({ length: half }, (_, index) => half + index + 1) });
  }
  return { left, right, final: rounds };
}

export function hideBracketResults(matches: BracketMatch[]): BracketMatch[] {
  return matches.map((match) => ({ ...match, winnerSide: null }));
}
