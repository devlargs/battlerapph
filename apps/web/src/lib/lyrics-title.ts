export function lyricsTitle(battleName: string, emcees: string[]): string {
  const matchup = emcees.length === 2 ? emcees.join(' vs ') : battleName
  return `${matchup} lyrics & verses`
}
