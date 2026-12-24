import type { BattleDetail } from '@battlerapph/data'

export type WatchFrame = {
  handle: string
  title: string
  subtitle: string
  hasTranscript: boolean
}

export function toWatchFrame(battle: BattleDetail): WatchFrame {
  const place = [battle.event.league?.name, battle.event.name].filter(Boolean).join(' · ')
  const emcees = battle.emcees.map((emcee) => emcee.alias).filter(Boolean).join(' vs ')

  return {
    handle: battle.slug ?? battle._id,
    title: battle.name,
    subtitle: place || emcees,
    hasTranscript: Boolean(battle.verses?.length || battle.verse?.trim()),
  }
}
