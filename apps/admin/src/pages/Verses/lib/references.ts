import {
  VerseReferenceKind as GraphqlVerseReferenceKind,
  VerseReferenceScope as GraphqlVerseReferenceScope,
  type VerseReferenceInput,
} from '@/graphql/generated/types';

export const VERSE_REFERENCE_SCOPES = ['line', 'verse-group', 'highlight'] as const;

export type VerseReferenceScope = (typeof VERSE_REFERENCE_SCOPES)[number];

export const VERSE_REFERENCE_KINDS = [
  'line-reference',
  'line-parody',
  'line-verse-group',
  'verse-group-parody',
  'highlight-emcee',
  'highlight-league',
  'highlight-battle',
  'highlight-event',
  'highlight-verse-group',
  'external',
] as const;

export type VerseReferenceKind = (typeof VERSE_REFERENCE_KINDS)[number];

export type EditableVerseReference = {
  id: string;
  scope: VerseReferenceScope;
  kind: VerseReferenceKind;
  lineId?: number;
  lineUid?: string;
  verseGroupId?: string;
  start?: number;
  end?: number;
  targetLineId?: number;
  targetLineUid?: string;
  targetVerseGroupId?: string;
  targetEmceeId?: string;
  targetLeagueId?: string;
  targetBattleId?: string;
  targetEventId?: string;
  externalLabel?: string;
  externalUrl?: string;
};

export const REFERENCE_KINDS_BY_SCOPE: Record<
  VerseReferenceScope,
  VerseReferenceKind[]
> = {
  line: ['line-reference', 'line-parody', 'line-verse-group', 'external'],
  'verse-group': ['verse-group-parody', 'external'],
  highlight: [
    'highlight-emcee',
    'highlight-league',
    'highlight-battle',
    'highlight-event',
    'highlight-verse-group',
    'external',
  ],
};

export const REFERENCE_KIND_LABELS: Record<VerseReferenceKind, string> = {
  'line-reference': 'References line',
  'line-parody': 'Parodies line',
  'line-verse-group': 'References verse group',
  'verse-group-parody': 'Parodies verse group',
  'highlight-emcee': 'Emcee',
  'highlight-league': 'League',
  'highlight-battle': 'Battle',
  'highlight-event': 'Event',
  'highlight-verse-group': 'Verse group',
  external: 'External link',
};

export function createReferenceId(): string {
  return crypto.randomUUID();
}

const SCOPE_TO_GRAPHQL: Record<VerseReferenceScope, GraphqlVerseReferenceScope> = {
  line: GraphqlVerseReferenceScope.Line,
  'verse-group': GraphqlVerseReferenceScope.VerseGroup,
  highlight: GraphqlVerseReferenceScope.Highlight,
};

const KIND_TO_GRAPHQL: Record<VerseReferenceKind, GraphqlVerseReferenceKind> = {
  'line-reference': GraphqlVerseReferenceKind.LineReference,
  'line-parody': GraphqlVerseReferenceKind.LineParody,
  'line-verse-group': GraphqlVerseReferenceKind.LineVerseGroup,
  'verse-group-parody': GraphqlVerseReferenceKind.VerseGroupParody,
  'highlight-emcee': GraphqlVerseReferenceKind.HighlightEmcee,
  'highlight-league': GraphqlVerseReferenceKind.HighlightLeague,
  'highlight-battle': GraphqlVerseReferenceKind.HighlightBattle,
  'highlight-event': GraphqlVerseReferenceKind.HighlightEvent,
  'highlight-verse-group': GraphqlVerseReferenceKind.HighlightVerseGroup,
  external: GraphqlVerseReferenceKind.External,
};

const GRAPHQL_TO_SCOPE = {
  LINE: 'line',
  VERSE_GROUP: 'verse-group',
  HIGHLIGHT: 'highlight',
} as const satisfies Record<string, VerseReferenceScope>;

const GRAPHQL_TO_KIND = {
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
} as const satisfies Record<string, VerseReferenceKind>;

function normalizeScopeFromApi(scope: string): VerseReferenceScope {
  if (scope in GRAPHQL_TO_SCOPE) {
    return GRAPHQL_TO_SCOPE[scope as keyof typeof GRAPHQL_TO_SCOPE];
  }

  if ((VERSE_REFERENCE_SCOPES as readonly string[]).includes(scope)) {
    return scope as VerseReferenceScope;
  }

  return scope as VerseReferenceScope;
}

function normalizeKindFromApi(kind: string): VerseReferenceKind {
  if (kind in GRAPHQL_TO_KIND) {
    return GRAPHQL_TO_KIND[kind as keyof typeof GRAPHQL_TO_KIND];
  }

  if ((VERSE_REFERENCE_KINDS as readonly string[]).includes(kind)) {
    return kind as VerseReferenceKind;
  }

  return kind as VerseReferenceKind;
}

export function mapApiReferences(
  references:
    | Array<{
        id: string;
        scope: string;
        kind: string;
        lineId?: number | null;
        lineUid?: string | null;
        verseGroupId?: string | null;
        start?: number | null;
        end?: number | null;
        targetLineId?: number | null;
        targetLineUid?: string | null;
        targetVerseGroupId?: string | null;
        targetEmceeId?: string | null;
        targetLeagueId?: string | null;
        targetBattleId?: string | null;
        targetEventId?: string | null;
        externalLabel?: string | null;
        externalUrl?: string | null;
      }>
    | null
    | undefined,
): EditableVerseReference[] {
  return (references ?? []).map((reference) => ({
    id: reference.id,
    scope: normalizeScopeFromApi(reference.scope),
    kind: normalizeKindFromApi(reference.kind),
    lineId: reference.lineId ?? undefined,
    lineUid: reference.lineUid ?? undefined,
    verseGroupId: reference.verseGroupId ?? undefined,
    start: reference.start ?? undefined,
    end: reference.end ?? undefined,
    targetLineId: reference.targetLineId ?? undefined,
    targetLineUid: reference.targetLineUid ?? undefined,
    targetVerseGroupId: reference.targetVerseGroupId ?? undefined,
    targetEmceeId: reference.targetEmceeId ?? undefined,
    targetLeagueId: reference.targetLeagueId ?? undefined,
    targetBattleId: reference.targetBattleId ?? undefined,
    targetEventId: reference.targetEventId ?? undefined,
    externalLabel: reference.externalLabel ?? undefined,
    externalUrl: reference.externalUrl ?? undefined,
  }));
}

export function toReferenceInput(
  references: EditableVerseReference[],
  lines?: Array<{ id: number; uid?: string }>,
  sourceBattleId?: string,
): VerseReferenceInput[] {
  const lineUidById = new Map(
    (lines ?? []).map((line) => [line.id, line.uid?.trim()] as const),
  );

  return references.map((reference) => {
    const targetBattleId = reference.targetBattleId?.trim();
    const isLineTarget =
      reference.kind === 'line-reference' || reference.kind === 'line-parody';
    const isCrossBattleLineTarget =
      isLineTarget &&
      Boolean(targetBattleId) &&
      Boolean(sourceBattleId) &&
      targetBattleId !== sourceBattleId;

    return {
      id: reference.id.trim(),
      scope: SCOPE_TO_GRAPHQL[reference.scope],
      kind: KIND_TO_GRAPHQL[reference.kind],
      lineId: reference.lineId,
      lineUid:
        reference.lineId != null
          ? (lineUidById.get(reference.lineId) ?? reference.lineUid?.trim()) || undefined
          : reference.lineUid?.trim() || undefined,
      verseGroupId: reference.verseGroupId?.trim() || undefined,
      start: reference.start,
      end: reference.end,
      targetLineId: reference.targetLineId,
      targetLineUid: isCrossBattleLineTarget
        ? reference.targetLineUid?.trim() || undefined
        : reference.targetLineId != null
          ? (lineUidById.get(reference.targetLineId) ??
              reference.targetLineUid?.trim()) ||
            undefined
          : reference.targetLineUid?.trim() || undefined,
      targetVerseGroupId: reference.targetVerseGroupId?.trim() || undefined,
      targetEmceeId: reference.targetEmceeId?.trim() || undefined,
      targetLeagueId: reference.targetLeagueId?.trim() || undefined,
      targetBattleId: isLineTarget ? targetBattleId || undefined : targetBattleId,
      targetEventId: reference.targetEventId?.trim() || undefined,
      externalLabel: reference.externalLabel?.trim() || undefined,
      externalUrl: reference.externalUrl?.trim() || undefined,
    };
  });
}

export function remapReferenceLineIds(
  references: EditableVerseReference[],
  idMap: Map<number, number>,
): EditableVerseReference[] {
  return references.map((reference) => ({
    ...reference,
    lineId:
      reference.lineId != null
        ? (idMap.get(reference.lineId) ?? reference.lineId)
        : undefined,
    targetLineId:
      reference.targetLineId != null
        ? (idMap.get(reference.targetLineId) ?? reference.targetLineId)
        : undefined,
  }));
}

export function removeReferencesForLineIds(
  references: EditableVerseReference[],
  lineIds: Set<number>,
): EditableVerseReference[] {
  return references.filter(
    (reference) =>
      !(
        (reference.scope === 'line' || reference.scope === 'highlight') &&
        reference.lineId != null &&
        lineIds.has(reference.lineId)
      ),
  );
}

export function removeReferencesForVerseGroupIds(
  references: EditableVerseReference[],
  groupIds: Set<string>,
): EditableVerseReference[] {
  return references.filter((reference) => {
    if (reference.scope === 'verse-group' && reference.verseGroupId) {
      return !groupIds.has(reference.verseGroupId);
    }
    if (reference.targetVerseGroupId && groupIds.has(reference.targetVerseGroupId)) {
      return false;
    }
    return true;
  });
}

export function getLineScopedReferencesForLine(
  references: EditableVerseReference[],
  lineId: number,
): EditableVerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'line' && reference.lineId === lineId,
  );
}

export function getReferencesForLine(
  references: EditableVerseReference[],
  lineId: number,
): EditableVerseReference[] {
  return references.filter(
    (reference) =>
      (reference.scope === 'line' && reference.lineId === lineId) ||
      (reference.scope === 'highlight' && reference.lineId === lineId),
  );
}

export function getReferencesForVerseGroup(
  references: EditableVerseReference[],
  verseGroupId: string,
): EditableVerseReference[] {
  return references.filter(
    (reference) =>
      reference.scope === 'verse-group' && reference.verseGroupId === verseGroupId,
  );
}

export function getHighlightReferencesForLine(
  references: EditableVerseReference[],
  lineId: number,
): EditableVerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'highlight' && reference.lineId === lineId,
  );
}

export function formatReferenceSummary(
  reference: EditableVerseReference,
  options?: {
    lineLabel?: (lineId: number) => string;
    groupLabel?: (groupId: string) => string;
  },
): string {
  const lineLabel = options?.lineLabel ?? ((id) => `Line ${id}`);
  const groupLabel = options?.groupLabel ?? ((id) => `Group ${id.slice(0, 8)}`);

  switch (reference.kind) {
    case 'line-reference':
      return `${lineLabel(reference.targetLineId ?? 0)}`;
    case 'line-parody':
      return `Parody of ${lineLabel(reference.targetLineId ?? 0)}`;
    case 'line-verse-group':
    case 'highlight-verse-group':
      return groupLabel(reference.targetVerseGroupId ?? '');
    case 'verse-group-parody':
      return `Parody of ${groupLabel(reference.targetVerseGroupId ?? '')}`;
    case 'highlight-emcee':
      return 'Emcee reference';
    case 'highlight-league':
      return 'League reference';
    case 'highlight-battle':
      return 'Battle reference';
    case 'highlight-event':
      return 'Event reference';
    case 'external':
      return reference.externalLabel ?? 'External link';
    default:
      return REFERENCE_KIND_LABELS[reference.kind];
  }
}

export function isReferenceComplete(reference: EditableVerseReference): boolean {
  switch (reference.kind) {
    case 'line-reference':
    case 'line-parody':
      return Boolean(reference.targetBattleId?.trim()) && reference.targetLineId != null;
    case 'line-verse-group':
    case 'highlight-verse-group':
    case 'verse-group-parody':
      return Boolean(reference.targetVerseGroupId?.trim());
    case 'highlight-emcee':
      return Boolean(reference.targetEmceeId?.trim());
    case 'highlight-league':
      return Boolean(reference.targetLeagueId?.trim());
    case 'highlight-battle':
      return Boolean(reference.targetBattleId?.trim());
    case 'highlight-event':
      return Boolean(reference.targetEventId?.trim());
    case 'external':
      return Boolean(reference.externalLabel?.trim() && reference.externalUrl?.trim());
    default:
      return false;
  }
}
