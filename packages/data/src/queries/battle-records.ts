import type { BattleDetail, BattleDetailEmcee } from '../types/battle'

export type BattleGroupRecord = {
  label: 'Record' | 'Team record' | '1v1 record'
  wins: number
  losses: number
}

export type BattleEmceeGroup = {
  emcees: BattleDetailEmcee[]
  record: BattleGroupRecord | null
}

const TEAM_TYPES = new Set(['TWO_VS_TWO', 'THREE_VS_THREE', 'FIVE_VS_FIVE'])

function soloGroup(
  emcee: BattleDetailEmcee,
  label: BattleGroupRecord['label'] | null,
): BattleEmceeGroup {
  return {
    emcees: [emcee],
    record: label ? { label, wins: emcee.wins ?? 0, losses: emcee.losses ?? 0 } : null,
  }
}

/**
 * How the battle page groups a battle's emcees and which record each group
 * shows. One-on-one: each emcee with their one-on-one record. Team battles
 * with a recorded result: the two sides, each with its team record. Team
 * battles without one: each emcee with no record, since sides are unknown.
 * 1v1v1 and Royal Rumble: each emcee with their one-on-one record.
 */
export function battleEmceeGroups(
  battle: Pick<BattleDetail, 'type' | 'emcees' | 'teams'>,
): BattleEmceeGroup[] {
  if (!TEAM_TYPES.has(battle.type)) {
    const label =
      battle.type === 'ROYAL_RUMBLE' || battle.type === 'ONE_VS_ONE_VS_ONE' ? '1v1 record' : 'Record'
    return battle.emcees.map((emcee) => soloGroup(emcee, label))
  }
  const byId = new Map(battle.emcees.map((emcee) => [emcee._id, emcee]))
  const sides = (battle.teams ?? []).map((team) => ({
    emcees: team.emceeIds.flatMap((id) => byId.get(id) ?? []),
    record: { label: 'Team record' as const, wins: team.wins, losses: team.losses },
  }))
  const complete =
    sides.length === 2 &&
    sides.reduce((count, side) => count + side.emcees.length, 0) === battle.emcees.length
  return complete ? sides : battle.emcees.map((emcee) => soloGroup(emcee, null))
}
