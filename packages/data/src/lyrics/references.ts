import { leaguePath } from '../links'
import type { LyricLine, VerseGroup, VerseReference } from './types'

export type ReferenceDisplayContext = {
  lines: LyricLine[]
  verseGroups: VerseGroup[]
  currentBattleId?: string
  battleSlug?: string | null
  emceeAliasesById?: Record<string, string>
  emceeSlugsById?: Record<string, string>
  leagueName?: string
  leagueId?: string
  leagueSlug?: string | null
  eventName?: string
  eventId?: string
  eventSlug?: string | null
}

const SCOPE_FROM_API: Record<string, VerseReference['scope']> = {
  LINE: 'line',
  VERSE_GROUP: 'verse-group',
  HIGHLIGHT: 'highlight',
  line: 'line',
  'verse-group': 'verse-group',
  highlight: 'highlight',
}

const KIND_FROM_API: Record<string, VerseReference['kind']> = {
  LINE_REFERENCE: 'line-reference',
  LINE_PARODY: 'line-parody',
  LINE_VERSE_GROUP: 'line-verse-group',
  VERSE_GROUP_PARODY: 'verse-group-parody',
  HIGHLIGHT_EMCEE: 'highlight-emcee',
  HIGHLIGHT_LEAGUE: 'highlight-league',
  HIGHLIGHT_BATTLE: 'highlight-battle',
  HIGHLIGHT_EVENT: 'highlight-event',
  HIGHLIGHT_VERSE_GROUP: 'highlight-verse-group',
  EXTERNAL: 'external',
  'line-reference': 'line-reference',
  'line-parody': 'line-parody',
  'line-verse-group': 'line-verse-group',
  'verse-group-parody': 'verse-group-parody',
  'highlight-emcee': 'highlight-emcee',
  'highlight-league': 'highlight-league',
  'highlight-battle': 'highlight-battle',
  'highlight-event': 'highlight-event',
  'highlight-verse-group': 'highlight-verse-group',
  external: 'external',
}

export const REFERENCE_KIND_LABELS: Record<VerseReference['kind'], string> = {
  'line-reference': 'References line',
  'line-parody': 'Parodies line',
  'line-verse-group': 'References verse group',
  'verse-group-parody': 'Parodies verse group',
  'highlight-emcee': 'Emcee',
  'highlight-league': 'League',
  'highlight-battle': 'Battle',
  'highlight-event': 'Event',
  'highlight-verse-group': 'Verse group',
  external: 'External',
}

const VERSE_GROUP_KINDS: ReadonlySet<VerseReference['kind']> = new Set([
  'line-verse-group',
  'highlight-verse-group',
  'verse-group-parody',
])

export function normalizeReferenceScope(scope: string): VerseReference['scope'] {
  return SCOPE_FROM_API[scope] ?? (scope as VerseReference['scope'])
}

export function normalizeReferenceKind(kind: string): VerseReference['kind'] {
  return KIND_FROM_API[kind] ?? (kind as VerseReference['kind'])
}

export function mapApiReferences(
  references:
    | Array<{
        id: string
        scope: string
        kind: string
        lineId?: number | null
        lineUid?: string | null
        verseGroupId?: string | null
        start?: number | null
        end?: number | null
        targetLineId?: number | null
        targetLineUid?: string | null
        targetVerseGroupId?: string | null
        targetEmceeId?: string | null
        targetEmceeSlug?: string | null
        targetLeagueId?: string | null
        targetLeagueSlug?: string | null
        targetBattleId?: string | null
        targetBattleSlug?: string | null
        linkBattleId?: string | null
        targetTimestamp?: number | null
        targetLineText?: string | null
        linkBattleName?: string | null
        targetEventId?: string | null
        targetEventSlug?: string | null
        externalLabel?: string | null
        externalUrl?: string | null
      }>
    | null
    | undefined,
): VerseReference[] {
  return (references ?? []).map((reference) => ({
    id: reference.id,
    scope: normalizeReferenceScope(reference.scope),
    kind: normalizeReferenceKind(reference.kind),
    lineId: reference.lineId ?? undefined,
    lineUid: reference.lineUid ?? undefined,
    verseGroupId: reference.verseGroupId ?? undefined,
    start: reference.start ?? undefined,
    end: reference.end ?? undefined,
    targetLineId: reference.targetLineId ?? undefined,
    targetLineUid: reference.targetLineUid ?? undefined,
    targetVerseGroupId: reference.targetVerseGroupId ?? undefined,
    targetEmceeId: reference.targetEmceeId ?? undefined,
    targetEmceeSlug: reference.targetEmceeSlug ?? undefined,
    targetLeagueId: reference.targetLeagueId ?? undefined,
    targetLeagueSlug: reference.targetLeagueSlug ?? undefined,
    targetBattleId: reference.targetBattleId ?? undefined,
    targetBattleSlug: reference.targetBattleSlug ?? undefined,
    linkBattleId: reference.linkBattleId ?? undefined,
    targetTimestamp: reference.targetTimestamp ?? undefined,
    targetLineText: reference.targetLineText ?? undefined,
    linkBattleName: reference.linkBattleName ?? undefined,
    targetEventId: reference.targetEventId ?? undefined,
    targetEventSlug: reference.targetEventSlug ?? undefined,
    externalLabel: reference.externalLabel ?? undefined,
    externalUrl: reference.externalUrl ?? undefined,
  }))
}

function lineTimestamp(lines: LyricLine[], lineId: number): number | undefined {
  return lines.find((line) => line.id === lineId)?.timestamp
}

function verseGroupStartTimestamp(
  verseGroups: VerseGroup[],
  lines: LyricLine[],
  groupId: string,
): number | undefined {
  const group = verseGroups.find((item) => item.id === groupId)
  if (!group) {
    return undefined
  }

  return lineTimestamp(lines, group.startLineId)
}

function emceeHref(
  emceeId: string,
  targetSlug: string | undefined,
  context: ReferenceDisplayContext,
): string {
  const slug = targetSlug ?? context.emceeSlugsById?.[emceeId]
  return `/emcees/${slug ?? emceeId}`
}


function eventHref(
  eventId: string,
  targetSlug: string | undefined,
  context: ReferenceDisplayContext,
): string {
  const battleEventSlug = eventId === context.eventId ? context.eventSlug : null
  return `/events/${targetSlug || battleEventSlug || eventId}`
}

function battleWatchHref(
  battleKey: string,
  timestamp?: number,
): string {
  const base = `/battles/${battleKey}/watch`
  if (timestamp == null || Number.isNaN(timestamp)) {
    return base
  }

  return `${base}?t=${Number(timestamp.toFixed(2))}`
}

function resolveReferenceLinkBattleId(
  reference: VerseReference,
  context: ReferenceDisplayContext,
): string | undefined {
  return (
    reference.linkBattleId ??
    reference.targetBattleId ??
    context.currentBattleId
  )
}

function resolveReferenceWatchBattleKey(
  reference: VerseReference,
  context: ReferenceDisplayContext,
): string | undefined {
  const linkBattleId = resolveReferenceLinkBattleId(reference, context)
  if (!linkBattleId) {
    return undefined
  }

  const isSameBattle = linkBattleId === context.currentBattleId
  if (isSameBattle) {
    return context.battleSlug ?? linkBattleId
  }

  return reference.targetBattleSlug ?? linkBattleId
}

function resolveReferenceWatchTimestamp(
  reference: VerseReference,
  localTimestamp?: number,
): number | undefined {
  if (
    reference.targetTimestamp != null &&
    !Number.isNaN(reference.targetTimestamp)
  ) {
    return reference.targetTimestamp
  }

  return localTimestamp
}

export type VerseGroupTarget = {
  groupId: string
  /** Slug or id of the battle the group is in. */
  battleKey: string
  isSameBattle: boolean
  /** When the group's first shown line is said. */
  timestamp?: number
}

/** Where a reference to a verse group leads; null when there is nothing to open. */
export function resolveVerseGroupTarget(
  reference: VerseReference,
  context: ReferenceDisplayContext,
): VerseGroupTarget | null {
  const groupId = reference.targetVerseGroupId
  const battleKey = resolveReferenceWatchBattleKey(reference, context)
  if (!VERSE_GROUP_KINDS.has(reference.kind) || !groupId || !battleKey) {
    return null
  }

  const isSameBattle =
    resolveReferenceLinkBattleId(reference, context) === context.currentBattleId
  const timestamp = resolveReferenceWatchTimestamp(
    reference,
    isSameBattle
      ? verseGroupStartTimestamp(context.verseGroups, context.lines, groupId)
      : undefined,
  )

  return isSameBattle && timestamp === undefined
    ? null
    : { groupId, battleKey, isSameBattle, timestamp }
}

function resolveLineWatchHref(
  reference: VerseReference,
  context: ReferenceDisplayContext,
): string | null {
  if (reference.targetLineId == null && !reference.targetLineUid) {
    return null
  }

  const battleKey = resolveReferenceWatchBattleKey(reference, context)
  if (!battleKey) {
    return null
  }

  const linkBattleId = resolveReferenceLinkBattleId(reference, context)
  const isSameBattle = linkBattleId === context.currentBattleId
  const localTimestamp =
    isSameBattle && reference.targetLineId != null
      ? lineTimestamp(context.lines, reference.targetLineId)
      : undefined

  return battleWatchHref(
    battleKey,
    resolveReferenceWatchTimestamp(reference, localTimestamp),
  )
}

function leagueHref(
  leagueId: string,
  targetSlug: string | undefined,
  context: ReferenceDisplayContext,
): string {
  const battleLeagueSlug = leagueId === context.leagueId ? context.leagueSlug : null
  return leaguePath({ _id: leagueId, slug: targetSlug || battleLeagueSlug })
}

/** `leagueLink` replaces the league page link in an app without one. */
export function resolveReferenceHref(
  reference: VerseReference,
  context: ReferenceDisplayContext,
  leagueLink?: (leagueId: string) => string,
): string | null {
  switch (reference.kind) {
    case 'highlight-emcee':
      return reference.targetEmceeId
        ? emceeHref(reference.targetEmceeId, reference.targetEmceeSlug, context)
        : null
    case 'highlight-league':
      if (!reference.targetLeagueId) return null
      return leagueLink
        ? leagueLink(reference.targetLeagueId)
        : leagueHref(reference.targetLeagueId, reference.targetLeagueSlug, context)
    case 'highlight-event':
      return reference.targetEventId
        ? eventHref(reference.targetEventId, reference.targetEventSlug, context)
        : null
    case 'highlight-battle': {
      const battleKey = resolveReferenceWatchBattleKey(reference, context)
      return battleKey ? battleWatchHref(battleKey) : null
    }
    case 'highlight-verse-group':
    case 'line-verse-group':
    case 'verse-group-parody': {
      const target = resolveVerseGroupTarget(reference, context)
      return target ? battleWatchHref(target.battleKey, target.timestamp) : null
    }
    case 'line-reference':
    case 'line-parody':
      return resolveLineWatchHref(reference, context)
    case 'external':
      return reference.externalUrl?.trim() || null
    default:
      return null
  }
}

export function isExternalReferenceHref(href: string): boolean {
  return /^https?:\/\//i.test(href)
}

function truncateText(text: string, max = 40): string {
  const trimmed = text.trim()
  if (trimmed.length <= max) {
    return trimmed
  }

  return `${trimmed.slice(0, max)}…`
}

function isCrossBattleReference(
  reference: VerseReference,
  currentBattleId?: string,
): boolean {
  const linkBattleId =
    reference.linkBattleId ?? reference.targetBattleId ?? currentBattleId

  return Boolean(
    linkBattleId && currentBattleId && linkBattleId !== currentBattleId,
  )
}

function resolvedLineSnippet(
  reference: VerseReference,
  lines: LyricLine[],
): string | null {
  if (reference.targetLineText?.trim()) {
    return truncateText(reference.targetLineText)
  }

  if (reference.targetLineId != null) {
    return lineTextSnippet(lines, reference.targetLineId)
  }

  return null
}

function resolvedLineLabel(
  reference: VerseReference,
  lines: LyricLine[],
  currentBattleId?: string,
): string {
  if (reference.targetLineId != null) {
    if (isCrossBattleReference(reference, currentBattleId)) {
      return `Line ${reference.targetLineId}`
    }

    return lineDisplayLabel(lines, reference.targetLineId)
  }

  return 'Unknown line'
}

function lineDisplayLabel(lines: LyricLine[], lineId: number): string {
  const index = lines.findIndex((line) => line.id === lineId)
  if (index >= 0) {
    return `Line ${String(index + 1).padStart(2, '0')}`
  }

  return `Line ${lineId}`
}

function lineTextSnippet(lines: LyricLine[], lineId: number, max = 40): string | null {
  const line = lines.find((item) => item.id === lineId)
  if (!line?.text) {
    return null
  }

  const text = line.text.trim()
  if (text.length <= max) {
    return text
  }

  return `${text.slice(0, max)}…`
}

function verseGroupLabel(verseGroups: VerseGroup[], groupId?: string): string {
  const group = verseGroups.find((item) => item.id === groupId)
  return group?.label?.trim() || 'Verse group'
}

export function formatReferenceTarget(
  reference: VerseReference,
  context: ReferenceDisplayContext,
): string {
  const { lines, verseGroups, currentBattleId, emceeAliasesById, leagueName, leagueId, eventName, eventId } =
    context

  switch (reference.kind) {
    case 'line-reference': {
      const crossBattle = isCrossBattleReference(reference, currentBattleId)
      const snippet = resolvedLineSnippet(reference, lines)
      const label = resolvedLineLabel(reference, lines, currentBattleId)

      if (crossBattle) {
        const battleLabel = reference.linkBattleName?.trim() || 'Another battle'
        return snippet ? `${battleLabel} · ${snippet}` : `${battleLabel} · ${label}`
      }

      return snippet ? `${label} · ${snippet}` : label
    }
    case 'line-parody': {
      const label = resolvedLineLabel(reference, lines, currentBattleId)
      const snippet = resolvedLineSnippet(reference, lines)
      const crossBattle = isCrossBattleReference(reference, currentBattleId)

      if (crossBattle) {
        const battleLabel = reference.linkBattleName?.trim() || 'Another battle'
        return snippet
          ? `Parody · ${battleLabel} · ${snippet}`
          : `Parody · ${battleLabel} · ${label}`
      }

      return snippet ? `Parody of ${label} · ${snippet}` : `Parody of ${label}`
    }
    case 'line-verse-group':
    case 'highlight-verse-group':
    case 'verse-group-parody': {
      const label =
        reference.targetLineText?.trim() ||
        verseGroupLabel(verseGroups, reference.targetVerseGroupId)
      const battleName = isCrossBattleReference(reference, currentBattleId)
        ? reference.linkBattleName?.trim()
        : undefined
      return battleName ? `${label} · ${battleName}` : label
    }
    case 'highlight-emcee':
      return reference.targetEmceeId
        ? (emceeAliasesById?.[reference.targetEmceeId] ?? 'Emcee')
        : 'Emcee'
    case 'highlight-league':
      return reference.targetLeagueId && reference.targetLeagueId === leagueId && leagueName
        ? leagueName
        : 'League reference'
    case 'highlight-battle':
      return reference.targetBattleId && reference.targetBattleId !== currentBattleId
        ? 'Another battle'
        : 'This battle'
    case 'highlight-event':
      return reference.targetEventId && reference.targetEventId === eventId && eventName
        ? eventName
        : 'Event reference'
    case 'external':
      return reference.externalLabel?.trim() || 'External link'
    default:
      return REFERENCE_KIND_LABELS[reference.kind]
  }
}

export function formatReferenceChipLabel(
  reference: VerseReference,
  context: ReferenceDisplayContext,
  lineText?: string,
): string {
  if (reference.scope === 'highlight' && reference.start != null && reference.end != null) {
    const span = lineText?.slice(reference.start, reference.end).trim() || 'Highlight'
    return `${span} · ${formatReferenceTarget(reference, context)}`
  }

  return `${REFERENCE_KIND_LABELS[reference.kind]} · ${formatReferenceTarget(reference, context)}`
}

export function getLineScopedReferencesForLine(
  references: VerseReference[],
  lineId: number,
): VerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'line' && reference.lineId === lineId,
  )
}

export function getHighlightReferencesForLine(
  references: VerseReference[],
  lineId: number,
): VerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'highlight' && reference.lineId === lineId,
  )
}

export function getReferencesForVerseGroup(
  references: VerseReference[],
  verseGroupId: string,
): VerseReference[] {
  return references.filter(
    (reference) =>
      reference.scope === 'verse-group' && reference.verseGroupId === verseGroupId,
  )
}
