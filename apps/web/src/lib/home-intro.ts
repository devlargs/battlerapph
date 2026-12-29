import type { SiteStats } from '@battlerapph/data'

export const HOME_HEADING = 'Philippine battle rap lyrics and transcripts'

const LINE_COUNT_STEP = 10_000

function countsSentence(stats: SiteStats): string {
  const held = `It holds ${stats.battles.toLocaleString('en-US')} battles and ${stats.emcees.toLocaleString('en-US')} emcees`
  const lines = Math.floor((stats.lines ?? 0) / LINE_COUNT_STEP) * LINE_COUNT_STEP
  if (!lines) return `${held}.`
  return `${held}, with about ${lines.toLocaleString('en-US')} lines transcribed.`
}

export function homeIntro(stats: SiteStats | undefined): string {
  return [
    'Battle Rap PH (Battle Rap Philippines, or BattleRapPH) is a community archive of rap battles from FlipTop, Motus and other leagues: who battled, who won and what was said.',
    stats ? countsSentence(stats) : null,
    'Search it by battle, emcee or a single bar.',
  ]
    .filter(Boolean)
    .join(' ')
}
