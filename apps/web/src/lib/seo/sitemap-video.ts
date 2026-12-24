import { truncate, youtubeHdThumbnailUrl, youtubeThumbnailUrl } from '@battlerapph/utils'
import { videoUploadDate } from '#/lib/seo/json-ld'
import { yearOf } from '#/lib/seo/page-snippets'
import type { SitemapVideo } from '#/lib/seo/sitemap'

export type SitemapBattleVideo = {
  youtubeId: string
  name: string
  hdThumbnail: boolean
  publishedAt?: string | null
  durationSeconds?: number | null
  eventName?: string | null
  eventDate?: string | null
  createdAt?: string | null
}

const TITLE_LIMIT = 100
const MAX_DURATION_SECONDS = 28800

function validDuration(seconds: number | null | undefined): number | undefined {
  if (!seconds) return undefined
  const whole = Math.round(seconds)
  return whole >= 1 && whole <= MAX_DURATION_SECONDS ? whole : undefined
}

function heldAt(battle: SitemapBattleVideo): string {
  if (!battle.eventName) return ''
  const year = yearOf(battle.eventDate)
  return ` at ${battle.eventName}${year ? `, ${year}` : ''}`
}

export function sitemapVideo(battle: SitemapBattleVideo): SitemapVideo | undefined {
  const thumbnailUrl = battle.hdThumbnail
    ? youtubeHdThumbnailUrl(battle.youtubeId)
    : youtubeThumbnailUrl(battle.youtubeId)
  if (!thumbnailUrl) return undefined

  return {
    title: truncate(battle.name, TITLE_LIMIT),
    description: `Watch ${battle.name}${heldAt(battle)}, with the full lyrics and transcript.`,
    thumbnailUrl,
    playerUrl: `https://www.youtube.com/embed/${battle.youtubeId}`,
    publicationDate: videoUploadDate({
      youtubePublishedAt: battle.publishedAt ?? undefined,
      event: { name: '', path: '', date: battle.eventDate ?? undefined },
      createdAt: battle.createdAt ?? undefined,
    }),
    durationSeconds: validDuration(battle.durationSeconds),
  }
}
