import {
  type BattleDetail,
  type LeagueRef,
  mapBattleDetailToLyricsData,
} from '@battlerapph/data'
import {
  extractYoutubeVideoId,
  truncate,
  youtubeCardThumbnailUrl,
  youtubeHdThumbnailUrl,
  youtubeThumbnailUrl,
} from '@battlerapph/utils'
import { type BattleClip, battleClips } from '#/lib/seo/battle-clips'
import type { SeoImage } from '#/lib/seo/head-tags'
import { eventTitlePrefix, judgedResult, yearOf } from '#/lib/seo/page-snippets'

const TITLE_LIMIT = 65

export type BattleSeo = {
  slug: string
  title: string
  description: string
  canonicalPath: string
  image?: SeoImage
  thumbnailUrls: string[]
  name: string
  emcees: string[]
  emceeLinks: Array<{ name: string; path: string }>
  youtubeViews?: number
  event?: { name: string; path: string; date?: string }
  venue?: {
    name: string
    address?: string | null
    province?: string | null
    region?: string | null
  }
  league?: LeagueRef
  youtubeId?: string
  youtubePublishedAt?: string
  youtubeDurationSeconds?: number
  createdAt?: string
  hasTranscript: boolean
  clips: BattleClip[]
}

function extractYoutubeId(battle: BattleDetail): string | undefined {
  if (battle.youtubeId) return battle.youtubeId

  for (const url of battle.youtubeVideoUrls ?? []) {
    const videoId = extractYoutubeVideoId(url)
    if (videoId) return videoId
  }

  return undefined
}

function spacedWords(text: string): string {
  return ` ${text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ')} `
}

export function matchupSuffix(battleName: string, emcees: string[]): string {
  if (!emcees.length) return ''
  const nameWords = spacedWords(battleName)
  if (emcees.every((emcee) => nameWords.includes(spacedWords(emcee)))) return ''
  return ` (${emcees.join(' vs ')})`
}

function dated(place: string | undefined, year: number | undefined): string {
  return [place, year ? `(${year})` : undefined].filter(Boolean).join(' ')
}

export function battleTitle(
  name: string,
  event: string | undefined,
  league: string | undefined,
  year: number | undefined,
): string {
  if (!event) return truncate(`${name}${league ? ` | ${league}` : ''} Lyrics & Transcript`, 70)

  const places = [eventTitlePrefix(event, league), event, league]
    .map((place) => dated(place, year))
    .filter(Boolean)
  const titles = [
    `${name} Lyrics & Verses | ${places[0]}`,
    ...places.map((place) => `${name} Lyrics | ${place}`),
    dated(`${name} Lyrics`, year),
  ]
  return titles.find((title) => title.length <= TITLE_LIMIT) ?? truncate(`${name} Lyrics`, TITLE_LIMIT)
}

function shareImage(youtubeId: string | undefined, hasHd: boolean): SeoImage | undefined {
  const hd = hasHd ? youtubeHdThumbnailUrl(youtubeId) : undefined
  if (hd) return { url: hd, width: 1280, height: 720 }
  const url = youtubeThumbnailUrl(youtubeId)
  return url ? { url, width: 480, height: 360 } : undefined
}

export function toBattleSeo(battle: BattleDetail): BattleSeo {
  const slug = battle.slug ?? battle._id
  const emcees = battle.emcees.map((emcee) => emcee.alias).filter(Boolean)
  const league = battle.event.league ?? undefined
  const hasEvent = Boolean(battle.event._id)
  const year = yearOf(battle.event.date)
  const lineCount = battle.verses?.length ?? 0
  const suffix = matchupSuffix(battle.name, emcees)
  const heldAt = hasEvent ? ` at ${battle.event.name}${year ? `, ${year}` : ''}` : ''

  const youtubeId = extractYoutubeId(battle)
  const result = judgedResult(battle)
  const outcome = result ? ` ${result}` : ''
  const description = truncate(
    lineCount > 0
      ? `Full lyrics, verses and transcript for ${battle.name}${suffix}${heldAt}.${outcome} ${lineCount} lines with timestamps, rhyme breakdowns and annotations.`
      : `${battle.name}${suffix}${heldAt}.${outcome} ${youtubeId ? 'Watch the battle on Battle Rap PH.' : 'The video has not been released yet.'}`,
    220,
  )

  const image = shareImage(youtubeId, Boolean(battle.youtubeHdThumbnail))
  const lyricsData = mapBattleDetailToLyricsData(battle)

  return {
    slug,
    title: battleTitle(battle.name, hasEvent ? battle.event.name : undefined, league?.name, year),
    description,
    canonicalPath: `/battles/${slug}`,
    image,
    thumbnailUrls: [
      ...new Set([image?.url, youtubeThumbnailUrl(youtubeId), youtubeCardThumbnailUrl(youtubeId)]),
    ].filter((url): url is string => Boolean(url)),
    name: battle.name,
    emcees,
    emceeLinks: battle.emcees
      .filter((emcee) => emcee.alias)
      .map((emcee) => ({ name: emcee.alias, path: `/emcees/${emcee.slug ?? emcee._id}` })),
    youtubeViews: battle.youtubeViews ?? undefined,
    event: hasEvent
      ? {
          name: battle.event.name,
          path: `/events/${battle.event.slug ?? battle.event._id}`,
          date: battle.event.date ?? undefined,
        }
      : undefined,
    venue: battle.venue ?? undefined,
    league,
    youtubeId,
    youtubePublishedAt: battle.youtubePublishedAt ?? undefined,
    youtubeDurationSeconds: battle.youtubeDurationSeconds ?? undefined,
    createdAt: battle.createdAt ?? undefined,
    hasTranscript: lineCount > 0 || Boolean(battle.verse?.trim()),
    clips: lyricsData ? battleClips(lyricsData.video) : [],
  }
}
