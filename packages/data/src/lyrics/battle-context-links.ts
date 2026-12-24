import type { BattleDetailEvent } from '../types/battle'

export type BattleContextLinks = {
  eventHandle: string
  leagueHandle?: string
}

export function battleContextLinks(event: BattleDetailEvent): BattleContextLinks {
  return {
    eventHandle: event.slug ?? event._id,
    leagueHandle: event.league ? event.league.slug || event.league._id : undefined,
  }
}
