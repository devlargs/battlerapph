import type { EventBattleSummary, EventDetail } from '@battlerapph/data'
import type { SeoInput } from '#/lib/seo/head-tags'
import { eventEmcees } from '#/lib/event-results'
import { longDate, plural } from '#/lib/seo/page-snippets'

type ImageSize = { width: number; height: number }

export function imageSizeFromUrl(url: string | null | undefined): ImageSize | undefined {
  const match = url?.match(/--w=(\d+)--h=(\d+)/)
  if (!match) return undefined
  const size = { width: Number(match[1]), height: Number(match[2]) }
  return size.width > 0 && size.height > 0 ? size : undefined
}

export function eventShareImage(
  poster: string | null,
): Pick<SeoInput, 'imageUrl' | 'imageSize' | 'twitterCard'> {
  if (!poster) return {}
  const imageSize = imageSizeFromUrl(poster)
  const isLandscape = Boolean(imageSize && imageSize.width > imageSize.height)
  return {
    imageUrl: poster,
    imageSize,
    twitterCard: isLandscape ? 'summary_large_image' : 'summary',
  }
}

function mostViewed(battles: EventBattleSummary[]): EventBattleSummary | undefined {
  return battles.reduce<EventBattleSummary | undefined>(
    (best, battle) => ((battle.youtubeViews ?? 0) > (best?.youtubeViews ?? 0) ? battle : best),
    undefined,
  )
}

export function eventIntro(
  event: Pick<EventDetail, 'name' | 'date' | 'league' | 'location'>,
  battles: EventBattleSummary[],
): string {
  const league = event.league?.name ? `${event.league.name} ` : ''
  const date = longDate(event.date)
  const held = `${date ? ` on ${date}` : ''}${event.location?.name ? ` at ${event.location.name}` : ''}`
  const size = `${plural(battles.length, 'battle')} and ${plural(eventEmcees(battles).length, 'emcee')}`
  const top = battles.length > 1 ? mostViewed(battles) : undefined
  const watched = top
    ? ` The most viewed is ${top.name}, with ${plural(top.youtubeViews ?? 0, 'YouTube view')}.`
    : ''

  return `${event.name} was a ${league}battle rap event${held}, with ${size}.${watched}`
}
