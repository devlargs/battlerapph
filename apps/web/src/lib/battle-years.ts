import type { YearBattle } from '@battlerapph/data'

export type YearEvent = {
  _id: string
  name: string
  slug?: string | null
  date: string
  battles: YearBattle[]
}

export function groupByEvent(battles: YearBattle[]): YearEvent[] {
  const events = new Map<string, YearEvent>()
  for (const battle of battles) {
    const event = events.get(battle.eventId)
    if (event) {
      event.battles.push(battle)
      continue
    }
    events.set(battle.eventId, {
      _id: battle.eventId,
      name: battle.eventName,
      slug: battle.eventSlug,
      date: battle.eventDate,
      battles: [battle],
    })
  }
  return [...events.values()]
}
