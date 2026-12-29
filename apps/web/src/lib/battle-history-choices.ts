import {
  type EmceeBattle,
  emceeBattleFormatType,
  emceeBattleOpponents,
  emceeBattleOutcome,
  formatOpponentAliases,
} from '@battlerapph/data'
import { battleTypeLabel, formatShortDate } from '@battlerapph/utils'

export type BattleHistoryChoice = {
  label: string
  listed: string
}

export const MISSING_BATTLE = 'A missing battle'

export const BATTLE_HISTORY_WORDING = {
  choice: 'Which battle?',
  text: 'What should change?',
  placeholder: 'The opponent, event or result that is right, and where you saw it if you can…',
}

function eventDay(battle: EmceeBattle): string {
  const day = battle.event.date ? formatShortDate(battle.event.date) : ''
  return day === '-' ? '' : day
}

function resultText(battle: EmceeBattle, emceeId: string): string {
  const outcome = emceeBattleOutcome(battle, emceeId)
  if (outcome) return outcome === 'won' ? 'Won' : 'Lost'
  return battle.promo ? 'Draw' : 'No result recorded'
}

function matchup(battle: EmceeBattle, emceeId: string): string {
  const opponents = formatOpponentAliases(emceeBattleOpponents(battle, emceeId) ?? [])
  return opponents ? `vs ${opponents}` : battle.name
}

function battleLabel(battle: EmceeBattle, emceeId: string): string {
  return [matchup(battle, emceeId), battle.event.name, eventDay(battle)].filter(Boolean).join(' · ')
}

function battleListed(battle: EmceeBattle, emceeId: string, resultsHidden: boolean): string {
  return [
    matchup(battle, emceeId),
    resultsHidden ? 'Result hidden' : resultText(battle, emceeId),
    battleTypeLabel(emceeBattleFormatType(battle)),
    battle.event.league?.name,
    battle.event.name,
    eventDay(battle),
  ]
    .filter(Boolean)
    .join(' · ')
}

function listedCount(count: number): string {
  if (count === 0) return 'No battles logged yet'
  return `${count} battle${count === 1 ? '' : 's'} listed`
}

export function battleHistoryChoices(
  battles: EmceeBattle[],
  emceeId: string,
  resultsHidden = false,
): BattleHistoryChoice[] {
  const newestFirst = [...battles].sort(
    (a, b) => (Date.parse(b.event.date) || 0) - (Date.parse(a.event.date) || 0),
  )
  const timesUsed = new Map<string, number>()
  const listedBattles = newestFirst.map((battle) => {
    const label = battleLabel(battle, emceeId)
    const times = (timesUsed.get(label) ?? 0) + 1
    timesUsed.set(label, times)
    return { label: times === 1 ? label : `${label} (${times})`, listed: battleListed(battle, emceeId, resultsHidden) }
  })
  return [{ label: MISSING_BATTLE, listed: listedCount(battles.length) }, ...listedBattles]
}
