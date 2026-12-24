import type { EventBattleEmcee, EventBattleSummary } from '@battlerapph/data'

const TEAM_TYPES = new Set(['TWO_VS_TWO', 'THREE_VS_THREE', 'FIVE_VS_FIVE'])

export type BattleLine = {
  sides: EventBattleEmcee[][]
  separator: 'def.' | 'vs' | ','
}

type BattleResultFields = Pick<EventBattleSummary, 'type' | 'emcees' | 'winners'>

export function hasRecordedResult(battle: Pick<EventBattleSummary, 'emcees' | 'winners'>): boolean {
  const winnerIds = new Set((battle.winners ?? []).map((winner) => winner._id))
  return winnerIds.size > 0 && battle.emcees.some((emcee) => !winnerIds.has(emcee._id))
}

export function matchupLine(battle: BattleResultFields): BattleLine {
  return {
    sides: battle.emcees.map((emcee) => [emcee]),
    separator: TEAM_TYPES.has(battle.type ?? '') ? ',' : 'vs',
  }
}

export function resultLine(battle: BattleResultFields): BattleLine {
  if (!hasRecordedResult(battle)) return matchupLine(battle)
  const winnerIds = new Set((battle.winners ?? []).map((winner) => winner._id))
  return {
    sides: [
      battle.emcees.filter((emcee) => winnerIds.has(emcee._id)),
      battle.emcees.filter((emcee) => !winnerIds.has(emcee._id)),
    ],
    separator: 'def.',
  }
}

export function eventEmcees(battles: Pick<EventBattleSummary, 'emcees'>[]): EventBattleEmcee[] {
  const emcees = new Map<string, EventBattleEmcee>()
  for (const battle of battles) {
    for (const emcee of battle.emcees) emcees.set(emcee._id, emcee)
  }
  return [...emcees.values()]
}
