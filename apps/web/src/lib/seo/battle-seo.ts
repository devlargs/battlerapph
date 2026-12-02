import type { BattleDetail } from '#/services/supabase/types/battle'
import { mapBattleDetailToLyricsData } from '#/lib/battle-lyrics/map-battle-lyrics'
import { groupLinesIntoRounds } from '#/lib/battle-lyrics/lyrics-structure'
import { truncate } from '#/lib/seo/text'

export type BattleSeo = {
  slug: string
  title: string
  description: string
  canonicalPath: string
  imageUrl?: string
  name: string
  emcees: string[]
  eventName: string
  eventDate?: string
  leagueName?: string
  youtubeId?: string
  lineCount: number
  rounds: Array<{ roundNumber: number; speaker: string; timestamp: number }>
}

function extractYoutubeId(battle: BattleDetail): string | undefined {
  if (battle.youtubeId) return battle.youtubeId

  for (const url of battle.youtubeVideoUrls ?? []) {
    const match = url
      .trim()
      .match(
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      )
    if (match?.[1]) return match[1]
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

export function toBattleSeo(battle: BattleDetail): BattleSeo {
  const slug = battle.slug ?? battle._id
  const emcees = battle.emcees.map((emcee) => emcee.alias).filter(Boolean)
  const leagueName = battle.event.league?.name ?? undefined
  const year = battle.event.date
    ? new Date(battle.event.date).getFullYear()
    : undefined
  const lineCount = battle.verses?.length ?? 0
  const matchup = emcees.length ? emcees.join(' vs ') : ''
  const matchupSuffix =
    matchup && matchup.toLowerCase() !== battle.name.toLowerCase()
      ? ` (${matchup})`
      : ''

  const title = truncate(
    `${battle.name}${leagueName ? ` | ${leagueName}` : ''} Lyrics & Transcript`,
    70,
  )

  const description = truncate(
    lineCount > 0
      ? `Full lyrics and transcript for ${battle.name}${matchupSuffix} at ${battle.event.name}${year ? `, ${year}` : ''}. ${lineCount} lines with timestamps, rhyme breakdowns and annotations.`
      : `${battle.name}${matchupSuffix} at ${battle.event.name}${year ? `, ${year}` : ''}. Watch the battle on Battle Rap PH.`,
    170,
  )

  const youtubeId = extractYoutubeId(battle)

  return {
    slug,
    title,
    description,
    canonicalPath: `/battles/${slug}`,
    imageUrl: youtubeId
      ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
      : undefined,
    name: battle.name,
    emcees,
    eventName: battle.event.name,
    eventDate: battle.event.date ?? undefined,
    leagueName,
    youtubeId,
    lineCount,
    rounds: roundClips(battle),
  }
}
