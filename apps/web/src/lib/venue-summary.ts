import type { LocationEvent, LocationStats } from '@battlerapph/data'
import { isoDay, plural, yearSpan } from '#/lib/seo/page-snippets'

type SummaryEvent = Pick<LocationEvent, '_id' | 'name' | 'slug' | 'date'>

export type VenueSummary = {
  counts: string
  firstEvent: SummaryEvent | null
  latestEvent: SummaryEvent | null
  emcees: LocationStats['topEmcees']
  hasRegulars: boolean
}

function byDayThenName(a: SummaryEvent, b: SummaryEvent): number {
  return (
    (isoDay(a.date) ?? '').localeCompare(isoDay(b.date) ?? '') ||
    a.name.localeCompare(b.name, 'en', { numeric: true })
  )
}

export function venueSummary(
  events: SummaryEvent[],
  stats: LocationStats | null | undefined,
): VenueSummary | null {
  if (!events.length) return null

  const dated = events.filter((event) => isoDay(event.date)).sort(byDayThenName)
  const latestEvent = dated.at(-1) ?? null
  const battles = stats?.battleCount ? ` and ${plural(stats.battleCount, 'battle')}` : ''
  const topEmcees = stats?.topEmcees ?? []
  const regulars = topEmcees.filter((emcee) => emcee.battleCount > 1)

  return {
    counts: `${plural(events.length, 'event')}${battles}${yearSpan(events.map((event) => event.date))}`,
    firstEvent: dated.length > 1 ? dated[0] : null,
    latestEvent,
    emcees: regulars.length ? regulars : topEmcees,
    hasRegulars: regulars.length > 0,
  }
}
