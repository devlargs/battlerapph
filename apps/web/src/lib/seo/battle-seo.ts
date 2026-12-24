import {
  type BattleDetail,
  groupLinesIntoRounds,
  mapBattleDetailToLyricsData,
} from '@battlerapph/data'
import {
  extractYoutubeVideoId,
  formatIsoDate,
  truncate,
  youtubeThumbnailUrl,
} from '@battlerapph/utils'
import { judgedResult } from '#/lib/seo/page-snippets'

export type BattleSeo = {
  slug: string
  title: string
  description: string
  canonicalPath: string
  imageUrl?: string
  name: string
  emcees: string[]
  emceeLinks: Array<{ name: string; path: string }>
  youtubeViews?: number
  eventName: string
  eventDate?: string
  leagueName?: string
  youtubeId?: string
  /** When the video was published on YouTube, if known. */
  youtubePublishedAt?: string
  youtubeDurationSeconds?: number
  /** When the battle was added to the site. */
  createdAt?: string
  lineCount: number
  rounds: Array<{ roundNumber: number; speaker: string; timestamp: number }>
}

function extractYoutubeId(battle: BattleDetail): string | undefined {
  if (battle.youtubeId) return battle.youtubeId

  for (const url of battle.youtubeVideoUrls ?? []) {
    const videoId = extractYoutubeVideoId(url)
    if (videoId) return videoId
  }

  return undefined
}

function roundClips(battle: BattleDetail) {
  const lyricsData = mapBattleDetailToLyricsData(battle)
  if (!lyricsData) return []

  return groupLinesIntoRounds(lyricsData.video)
    .map((round) => {
      const firstLine = round.speakers.flatMap((section) => section.lines)[0]
      if (!firstLine) return null

      return {
        roundNumber: round.roundNumber,
        speaker: round.speakers[0]?.displayName ?? firstLine.speaker,
        timestamp: firstLine.timestamp,
      }
    })
    .filter((clip): clip is NonNullable<typeof clip> => clip !== null)
    .slice(0, 10)
}

function nameSet(names: string[]): string {
  return names
    .map((name) => name.trim().replace(/\s+/g, ' ').toLowerCase())
    .filter(Boolean)
    .sort()
    .join('\n')
}

export function matchupSuffix(battleName: string, emcees: string[]): string {
  if (!emcees.length) return ''
  const namedInTitle = battleName.split(/\s+vs\.?\s+/i)
  if (nameSet(namedInTitle) === nameSet(emcees)) return ''
  return ` (${emcees.join(' vs ')})`
}

function philippineYear(date: string | null | undefined): number | undefined {
  const isoDate = formatIsoDate(date)
  return isoDate === '-' ? undefined : Number(isoDate.slice(0, 4))
}

export function toBattleSeo(battle: BattleDetail): BattleSeo {
  const slug = battle.slug ?? battle._id
  const emcees = battle.emcees.map((emcee) => emcee.alias).filter(Boolean)
  const leagueName = battle.event.league?.name ?? undefined
  const year = philippineYear(battle.event.date)
  const lineCount = battle.verses?.length ?? 0
  const suffix = matchupSuffix(battle.name, emcees)

  const title = truncate(
    `${battle.name}${leagueName ? ` | ${leagueName}` : ''} Lyrics & Transcript`,
    70,
  )

  const result = judgedResult(battle)
  const outcome = result ? ` ${result}` : ''
  const description = truncate(
    lineCount > 0
      ? `Full lyrics and transcript for ${battle.name}${suffix} at ${battle.event.name}${year ? `, ${year}` : ''}.${outcome} ${lineCount} lines with timestamps, rhyme breakdowns and annotations.`
      : `${battle.name}${suffix} at ${battle.event.name}${year ? `, ${year}` : ''}.${outcome} Watch the battle on Battle Rap PH.`,
    220,
  )

  const youtubeId = extractYoutubeId(battle)

  return {
    slug,
    title,
    description,
    canonicalPath: `/battles/${slug}`,
    imageUrl: youtubeThumbnailUrl(youtubeId),
    name: battle.name,
    emcees,
    emceeLinks: battle.emcees
      .filter((emcee) => emcee.alias)
      .map((emcee) => ({ name: emcee.alias, path: `/emcees/${emcee.slug ?? emcee._id}` })),
    youtubeViews: battle.youtubeViews ?? undefined,
    eventName: battle.event.name,
    eventDate: battle.event.date ?? undefined,
    leagueName,
    youtubeId,
    youtubePublishedAt: battle.youtubePublishedAt ?? undefined,
    youtubeDurationSeconds: battle.youtubeDurationSeconds ?? undefined,
    createdAt: battle.createdAt ?? undefined,
    lineCount,
    rounds: roundClips(battle),
  }
}
