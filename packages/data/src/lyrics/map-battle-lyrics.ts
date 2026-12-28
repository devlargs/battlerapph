import { resolveBattleYoutubeId } from '../queries/battles'
import type { BattleDetail } from '../types/battle'
import { mapApiReferences } from './references'
import { resolveBattleVoices } from './speaker-voices'
import type { BattleLyricsData, BattleLyricsVideo } from './types'
import type { BattleContext } from './battle-context'

export function mapBattleDetailToLyricsData(
  api: BattleDetail,
): BattleLyricsData | null {
  const youtubeId = resolveBattleYoutubeId(api)
  if (!youtubeId || !api.verses?.length) {
    return null
  }

  const video: BattleLyricsVideo = {
    title: api.name,
    artists: resolveBattleVoices(
      api.emcees.map((emcee) => emcee.alias).filter(Boolean),
      api.verses,
    ),
    lines: api.verses.map((line) => ({
      id: line.id,
      uid: line.uid,
      timestamp: line.timestamp,
      roundNumber: line.roundNumber ?? null,
      speaker: line.speaker,
      text: line.text,
    })),
    verseGroups: (api.verseGroups ?? []).map((group) => ({
      id: group.id,
      roundNumber: group.roundNumber,
      speaker: group.speaker,
      startLineId: group.startLineId,
      endLineId: group.endLineId,
      label: group.label ?? undefined,
      explanation: group.explanation ?? undefined,
      techniques: group.techniques ?? [],
    })),
    rhymeTags: (api.rhymeTags ?? []).map((tag) => ({
      id: tag.id,
      lineId: tag.lineId,
      syllables: tag.syllables.map((syllable) => ({
        word: syllable.word,
        color: syllable.color,
        start: syllable.start,
        end: syllable.end,
      })),
    })),
    references: mapApiReferences(api.references),
  }

  return { youtubeId, video }
}

export function mapBattleDetailToWatchContext(api: BattleDetail): BattleContext {
  return {
    battleId: api._id,
    slug: api.slug,
    eventName: api.event.name,
    eventDate: api.event.date,
    leagueName: api.event.league?.name,
    locationName: api.event.location?.name,
    leagueId: api.event.league?._id,
    leagueSlug: api.event.league?.slug ?? api.event.league?._id,
    eventId: api.event._id,
    eventSlug: api.event.slug ?? api.event._id,
    emceeAliasesById: Object.fromEntries(
      api.emcees.map((emcee) => [emcee._id, emcee.alias]),
    ),
    emceeSlugsById: Object.fromEntries(
      api.emcees.map((emcee) => [emcee._id, emcee.slug ?? emcee._id]),
    ),
    battleRecords: [],
  }
}
