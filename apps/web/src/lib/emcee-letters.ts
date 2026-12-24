export const OTHER_LETTER = 'other'

export function emceeLetterLabel(letter: string): string {
  return letter === OTHER_LETTER ? '#' : letter.toUpperCase()
}

export function emceeLetterName(letter: string): string {
  return letter === OTHER_LETTER ? 'a number or symbol' : letter.toUpperCase()
}

export function emceeRecordText(wins: number, losses: number): string | null {
  if (wins + losses === 0) return null
  return `${wins} ${wins === 1 ? 'win' : 'wins'}, ${losses} ${losses === 1 ? 'loss' : 'losses'}`
}
