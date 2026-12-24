export const INTRO_ROUND = 0;
export const JUDGING_ROUND = 1000;
export const RESULTS_ROUND = 1001;
export const MAX_NUMBERED_ROUND = 99;

const SECTION_NAMES = new Map<number, string>([
  [INTRO_ROUND, 'Intro'],
  [JUDGING_ROUND, 'Judging'],
  [RESULTS_ROUND, 'Results'],
]);

export function isNumberedRound(round: number): boolean {
  return !SECTION_NAMES.has(round);
}

export function battleRoundName(round: number): string {
  return SECTION_NAMES.get(round) ?? `Round ${round}`;
}

export function battleRoundShortName(round: number): string {
  return SECTION_NAMES.get(round) ?? `R${round}`;
}

export function parseRound(value: string): number | null {
  const text = value.trim().toLowerCase();

  for (const [round, name] of SECTION_NAMES) {
    if (name.toLowerCase() === text) return round;
  }

  const digits = text.match(/^(?:r|round\s+)?(\d+)$/)?.[1];
  if (!digits) return null;

  const round = Number(digits);
  return round >= 1 && round <= MAX_NUMBERED_ROUND ? round : null;
}
