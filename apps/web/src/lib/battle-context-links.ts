import type { BattleDetailEvent } from '#/services/supabase/types/battle'

export type BattleContextLinks = {
  eventHandle: string
  leagueId?: string
}

export function battleContextLinks(event: BattleDetailEvent): BattleContextLinks {
  return {
    eventHandle: event.slug ?? event._id,
    leagueId: event.league?._id,
  }
}
