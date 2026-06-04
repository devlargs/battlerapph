import {
  GET_BATTLE_BY_ID,
  GET_BATTLE_BY_SLUG,
  GET_EVENT_BATTLES,
} from '#/services/graphql/queries/battles'
import { resolveEmceeImage } from '#/services/graphql/emcees'
import type {
  BattleDetail,
  BattleDetailEmcee,
  BattleLineRhymeTag,
  BattleVerseLine,
  EventBattleSummary,
} from '#/services/graphql/types/battle'
import { mapBattleDetailToLyricsData } from '#/lib/battle-lyrics/map-battle-lyrics'
import type { BattleLyricsData } from '#/lib/battle-lyrics/types'
import { battleFormatLabel, battleYoutubeThumbnail } from '#/services/meilisearch/battles'
import type { Battle, Emcee, TranscriptRound, VerseGroup } from '#/types'
import { fetchGraphQL } from '#/utils/fetchGraphQL'

function isBattleId(value: string): boolean {
  return value.startsWith('btl_')
}

export async function fetchBattleBySlugOrId(
  slugOrId: string,
): Promise<BattleDetail | null> {
  if (isBattleId(slugOrId)) {
    const data = await fetchGraphQL<{ battle: BattleDetail }, { id: string }>(
      GET_BATTLE_BY_ID,
      { id: slugOrId },
    )
    return data.battle ?? null
  }

  const data = await fetchGraphQL<
    { getBattleBySlug: BattleDetail },
    { slug: string }
  >(GET_BATTLE_BY_SLUG, { slug: slugOrId })

  return data.getBattleBySlug ?? null
}

export async function fetchEventBattles(
  eventId: string,
): Promise<EventBattleSummary[]> {
  const data = await fetchGraphQL<
    { getEventBattles: EventBattleSummary[] },
    { eventId: string }
  >(GET_EVENT_BATTLES, { eventId })

  return data.getEventBattles ?? []
}

export function extractYoutubeVideoId(url: string): string | null {
  const trimmed = url.trim()
  if (!trimmed) return null

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ]

  for (const pattern of patterns) {
    const match = trimmed.match(pattern)
    if (match?.[1]) return match[1]
  }

  return null
}

export function resolveBattleYoutubeId(battle: BattleDetail): string | null {
  if (battle.youtubeId) return battle.youtubeId
  const firstUrl = battle.youtubeVideoUrls[0]
  if (!firstUrl) return null
  return extractYoutubeVideoId(firstUrl)
}

function resolveSpeakerId(
  speaker: string,
  emcees: BattleDetailEmcee[],
): string {
  const byId = emcees.find((e) => e._id === speaker)
  if (byId) return byId._id

  const normalized = speaker.trim().toLowerCase()
  const byAlias = emcees.find(
    (e) => e.alias.trim().toLowerCase() === normalized,
  )
  if (byAlias) return byAlias._id

  return emcees[0]?._id ?? speaker
}

const RHYME_COLORS = [
  '#38bdf8',
  '#f472b6',
  '#a78bfa',
  '#34d399',
  '#fbbf24',
]

function rhymeColorToId(color: string): number {
  const index = RHYME_COLORS.indexOf(color.toLowerCase())
  if (index >= 0) return index
  let hash = 0
  for (const char of color) hash = (hash + char.charCodeAt(0)) % RHYME_COLORS.length
  return hash
}

function buildSyllableParts(
  line: BattleVerseLine,
  rhymeTag?: BattleLineRhymeTag,
) {
  if (!rhymeTag?.syllables?.length) return undefined

  const parts: { text: string; colorId: number }[] = []
  let cursor = 0
  const text = line.text

  for (const syllable of rhymeTag.syllables) {
    if (syllable.start > cursor) {
      parts.push({ text: text.slice(cursor, syllable.start), colorId: -1 })
    }
    parts.push({
      text: text.slice(syllable.start, syllable.end),
      colorId: rhymeColorToId(syllable.color),
    })
    cursor = syllable.end
  }

  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), colorId: -1 })
  }

  return parts.filter((p) => p.text.length > 0)
}

function versesToRounds(
  verses: BattleVerseLine[] | null | undefined,
  rhymeTags: BattleLineRhymeTag[] | null | undefined,
  emcees: BattleDetailEmcee[],
): TranscriptRound[] {
  if (!verses?.length) return []

  const tagByLineId = new Map(
    (rhymeTags ?? []).map((tag) => [tag.lineId, tag] as const),
  )

  const roundNumbers = [
    ...new Set(verses.map((line) => line.roundNumber ?? 1)),
  ].sort((a, b) => a - b)

  return roundNumbers.map((roundNumber) => ({
    number: roundNumber,
    segments: verses
      .filter((line) => (line.roundNumber ?? 1) === roundNumber)
      .map((line) => ({
        id: String(line.id),
        timestamp: line.timestamp,
        speakerId: resolveSpeakerId(line.speaker, emcees),
        text: line.text,
        syllables: buildSyllableParts(line, tagByLineId.get(line.id)),
      })),
  }))
}

export function mapApiEmceeToView(emcee: BattleDetailEmcee): Emcee {
  const image = resolveEmceeImage(emcee)
  return {
    id: emcee._id,
    slug: emcee.slug ?? undefined,
    name: emcee.alias,
    location: '',
    bio: emcee.shortDescription?.trim() ?? '',
    avatar:
      image ??
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
    gender: 'Male',
    stats: {
      views: 0,
      battles: 0,
      averageViews: 0,
      wins: emcee.wins ?? 0,
      losses: emcee.losses ?? 0,
      age: 0,
    },
    debutYear: 0,
    strengths: [],
    weaknesses: [],
    primaryStyle: 'Battle Rap',
  }
}

export type BattleDetailViewModel = {
  battle: Battle
  emcees: Emcee[]
  judging: BattleDetail['judging']
  lyricsData: BattleLyricsData | null
  plainVerseHtml?: string
  relatedBattles: Array<{
    id: string
    title: string
    thumbnail: string
    eventId: string
  }>
}

export function mapBattleDetailToView(
  api: BattleDetail,
  relatedBattles: EventBattleSummary[] = [],
): BattleDetailViewModel {
  const emcees = api.emcees.map(mapApiEmceeToView)
  const rounds = versesToRounds(api.verses, api.rhymeTags, api.emcees)
  const videoId = resolveBattleYoutubeId(api) ?? ''
  const league = api.event.league?.name ?? 'Unknown League'
  const eventDate = new Date(api.event.date).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })

  const verseGroups: VerseGroup[] = (api.verseGroups ?? []).map((group) => ({
    id: group.id,
    name: group.label?.trim() || `Round ${group.roundNumber} — ${group.speaker}`,
    description: group.explanation?.trim() ?? '',
    schemesUsed: group.techniques ?? [],
    startSegmentId: String(group.startLineId),
    endSegmentId: String(group.endLineId),
  }))

  const battle: Battle = {
    id: api.slug ?? api._id,
    title: api.name,
    videoId,
    emcee1Id: emcees[0]?.id ?? '',
    emcee2Id: emcees[1]?.id ?? '',
    league,
    eventId: api.event._id,
    eventName: api.event.name,
    date: eventDate,
    views: api.youtubeViews ?? 0,
    thumbnail:
      battleYoutubeThumbnail(videoId) ??
      'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&h=450&fit=crop',
    format: battleFormatLabel(api.type) as Battle['format'],
    rounds,
    verseGroups,
  }

  const related = relatedBattles
    .filter((item) => item._id !== api._id)
    .map((item) => {
      const thumbId =
        item.youtubeId ??
        (item as { youtubeVideoUrls?: string[] }).youtubeVideoUrls?.[0]
      const ytId =
        typeof thumbId === 'string' && thumbId.includes('http')
          ? extractYoutubeVideoId(thumbId)
          : thumbId ?? null

      return {
        id: item.slug ?? item._id,
        title: item.name,
        thumbnail:
          battleYoutubeThumbnail(ytId) ??
          'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&h=225&fit=crop',
        eventId: api.event._id,
      }
    })

  return {
    battle,
    emcees,
    judging: api.judging,
    lyricsData: mapBattleDetailToLyricsData(api),
    plainVerseHtml: rounds.length === 0 ? api.verse ?? undefined : undefined,
    relatedBattles: related,
  }
}
