import {
  battleContextLinks,
  resolveBattleYoutubeId,
  type BattleDetail,
  type BattleDetailEmcee,
} from '@battlerapph/data'
import {
  battleTypeLabel,
  extractYoutubeVideoId,
  formatCount,
  formatDuration,
  formatShortDate,
  youtubeWatchUrl,
  isNumberedRound,
} from '@battlerapph/utils'

export type BattleFactLink =
  | { kind: 'emcee'; handle: string; label: string }
  | { kind: 'event'; handle: string; label: string }
  | { kind: 'league'; handle: string; label: string }
  | { kind: 'venue'; handle: string; label: string }
  | { kind: 'external'; href: string; label: string }

export type BattleFactRow = {
  label: string
  text?: string
  links?: BattleFactLink[]
  isResult?: boolean
}

export type BattleFactSection = {
  title: string
  rows: BattleFactRow[]
}

function emceeLink(emcee: BattleDetailEmcee): BattleFactLink {
  return { kind: 'emcee', handle: emcee.slug ?? emcee._id, label: emcee.alias }
}

function present(value?: string | null): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function battleFormatLabel(type?: string | null): string {
  return battleTypeLabel(type).replace(/^(\d+)v(\d+)$/, '$1 vs $2')
}

function matchSection(api: BattleDetail): BattleFactSection {
  const { eventHandle, leagueHandle } = battleContextLinks(api.event)
  const league = api.event.league
  const venue = api.venue
  const area = [present(venue?.province), present(venue?.region)]
    .filter(Boolean)
    .join(', ')
  const date = api.event.date ? formatShortDate(api.event.date) : '-'

  const rows: Array<BattleFactRow | null> = [
    { label: 'Format', text: battleFormatLabel(api.type) },
    api.promo ? { label: 'Promo battle', text: 'Yes' } : null,
    league && leagueHandle
      ? { label: 'League', links: [{ kind: 'league', handle: leagueHandle, label: league.name }] }
      : null,
    present(api.event.name)
      ? {
          label: 'Event',
          links: [{ kind: 'event', handle: eventHandle, label: api.event.name }],
        }
      : null,
    date !== '-' ? { label: 'Date', text: date } : null,
    venue
      ? {
          label: 'Venue',
          links: [{ kind: 'venue', handle: venue.slug ?? venue._id, label: venue.name }],
        }
      : null,
    present(venue?.address) ? { label: 'Address', text: present(venue?.address) } : null,
    area ? { label: 'Area', text: area } : null,
    api.emcees.length > 0
      ? {
          label: api.emcees.length === 1 ? 'Emcee' : 'Emcees',
          links: api.emcees.map(emceeLink),
        }
      : null,
  ]

  return { title: 'Match', rows: rows.filter((row): row is BattleFactRow => row !== null) }
}

function resultSection(api: BattleDetail): BattleFactSection {
  const winners = api.winners ?? []
  const label = winners.length > 1 ? 'Winners' : 'Winner'
  return {
    title: 'Result',
    rows: [
      winners.length > 0
        ? { label, links: winners.map(emceeLink), isResult: true }
        : { label, text: 'Not recorded' },
    ],
  }
}

function videoIds(api: BattleDetail): string[] {
  const ids = [
    resolveBattleYoutubeId(api),
    ...(api.youtubeVideoUrls ?? []).map((url) => extractYoutubeVideoId(url)),
  ].filter((id): id is string => Boolean(id))
  return [...new Set(ids)]
}

function videoSection(api: BattleDetail): BattleFactSection | null {
  const ids = videoIds(api)
  if (ids.length === 0) return null

  const counted = Boolean(api.youtubeStatsUpdatedAt) || (api.youtubeViews ?? 0) > 0
  const countedOn = api.youtubeStatsUpdatedAt
    ? formatShortDate(api.youtubeStatsUpdatedAt)
    : undefined
  const duration = formatDuration(api.youtubeDurationSeconds)

  const rows: Array<BattleFactRow | null> = [
    counted ? { label: 'YouTube views', text: formatCount(api.youtubeViews) } : null,
    counted ? { label: 'YouTube likes', text: formatCount(api.youtubeLikes) } : null,
    countedOn && countedOn !== '-' ? { label: 'Counted', text: countedOn } : null,
    api.youtubePublishedAt
      ? { label: 'Uploaded', text: formatShortDate(api.youtubePublishedAt) }
      : null,
    duration ? { label: 'Length', text: duration } : null,
    {
      label: ids.length > 1 ? 'Videos' : 'Video',
      links: ids.map((id, index) => ({
        kind: 'external',
        href: youtubeWatchUrl(id),
        label: index === 0 ? 'Watch on YouTube' : `Video ${index + 1}`,
      })),
    },
  ]

  return { title: 'Video', rows: rows.filter((row): row is BattleFactRow => row !== null) }
}

function transcriptSection(api: BattleDetail): BattleFactSection {
  const lines = api.verses ?? []
  if (lines.length === 0) {
    return {
      title: 'Transcript',
      rows: [
        present(api.verse)
          ? { label: 'Transcript', text: 'Text only, not timed' }
          : { label: 'Transcript', text: 'No transcript yet' },
      ],
    }
  }

  const rounds = new Set(
    lines.map((line) => line.roundNumber ?? 1).filter(isNumberedRound),
  ).size
  return {
    title: 'Transcript',
    rows: [
      { label: 'Rounds', text: formatCount(rounds) },
      { label: 'Lines', text: formatCount(lines.length) },
      { label: 'Verse breakdowns', text: formatCount(api.verseGroups?.length ?? 0) },
      { label: 'References', text: formatCount(api.references?.length ?? 0) },
    ],
  }
}

export function buildBattleFacts(api: BattleDetail): BattleFactSection[] {
  return [
    matchSection(api),
    resultSection(api),
    videoSection(api),
    transcriptSection(api),
  ].filter((section): section is BattleFactSection => section !== null)
}

export type BattleFactChoice = {
  label: string
  listed: string
}

const SELF_UPDATING_FACTS = new Set(['YouTube views', 'YouTube likes', 'Counted'])
const CORRECTABLE_SECTIONS = new Set(['Match', 'Result', 'Video'])

export function battleFactChoices(
  sections: BattleFactSection[],
  resultsHidden: boolean,
): BattleFactChoice[] {
  return sections
    .filter((section) => CORRECTABLE_SECTIONS.has(section.title))
    .flatMap((section) => section.rows)
    .filter((row) => !SELF_UPDATING_FACTS.has(row.label))
    .map((row) => ({
      label: row.label,
      listed:
        row.isResult && resultsHidden
          ? 'Hidden'
          : row.links?.length
            ? row.links.map((link) => (link.kind === 'external' ? link.href : link.label)).join(', ')
            : (row.text ?? ''),
    }))
}
