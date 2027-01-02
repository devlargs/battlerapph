import type { VerseReferenceInput } from '@/api/verse-normalization';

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

export const REFERENCE_KINDS_BY_SCOPE: Record<VerseReferenceScope, VerseReferenceKind[]> = {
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

/** Upper-case names the retired NestJS API used, still accepted when reading. */
const LEGACY_TO_SCOPE = {
  LINE: 'line',
  VERSE_GROUP: 'verse-group',
  HIGHLIGHT: 'highlight',
} as const satisfies Record<string, VerseReferenceScope>;

const LEGACY_TO_KIND = {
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
  if (scope in LEGACY_TO_SCOPE) {
    return LEGACY_TO_SCOPE[scope as keyof typeof LEGACY_TO_SCOPE];
  }

  if ((VERSE_REFERENCE_SCOPES as readonly string[]).includes(scope)) {
    return scope as VerseReferenceScope;
  }

  return scope as VerseReferenceScope;
}

function normalizeKindFromApi(kind: string): VerseReferenceKind {
  if (kind in LEGACY_TO_KIND) {
    return LEGACY_TO_KIND[kind as keyof typeof LEGACY_TO_KIND];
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
    | undefined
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
  sourceBattleId?: string
): VerseReferenceInput[] {
  const lineUidById = new Map((lines ?? []).map((line) => [line.id, line.uid?.trim()] as const));

  return references.map((reference) => {
    const targetBattleId = reference.targetBattleId?.trim();
    const isLineTarget = reference.kind === 'line-reference' || reference.kind === 'line-parody';
    const isCrossBattleLineTarget =
      isLineTarget &&
      Boolean(targetBattleId) &&
      Boolean(sourceBattleId) &&
      targetBattleId !== sourceBattleId;

    return {
      id: reference.id.trim(),
      scope: reference.scope,
      kind: reference.kind,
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
          ? (lineUidById.get(reference.targetLineId) ?? reference.targetLineUid?.trim()) ||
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
  idMap: Map<number, number>
): EditableVerseReference[] {
  return references.map((reference) => ({
    ...reference,
    lineId:
      reference.lineId != null ? (idMap.get(reference.lineId) ?? reference.lineId) : undefined,
    targetLineId:
      reference.targetLineId != null
        ? (idMap.get(reference.targetLineId) ?? reference.targetLineId)
        : undefined,
  }));
}

export function removeReferencesForLineIds(
  references: EditableVerseReference[],
  lineIds: Set<number>
): EditableVerseReference[] {
  return references.filter(
    (reference) =>
      !(
        (reference.scope === 'line' || reference.scope === 'highlight') &&
        reference.lineId != null &&
        lineIds.has(reference.lineId)
      )
  );
}

export function removeReferencesForVerseGroupIds(
  references: EditableVerseReference[],
  groupIds: Set<string>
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
  lineId: number
): EditableVerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'line' && reference.lineId === lineId
  );
}

export function getReferencesForLine(
  references: EditableVerseReference[],
  lineId: number
): EditableVerseReference[] {
  return references.filter(
    (reference) =>
      (reference.scope === 'line' && reference.lineId === lineId) ||
      (reference.scope === 'highlight' && reference.lineId === lineId)
  );
}

export function getReferencesForVerseGroup(
  references: EditableVerseReference[],
  verseGroupId: string
): EditableVerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'verse-group' && reference.verseGroupId === verseGroupId
  );
}

export function getHighlightReferencesForLine(
  references: EditableVerseReference[],
  lineId: number
): EditableVerseReference[] {
  return references.filter(
    (reference) => reference.scope === 'highlight' && reference.lineId === lineId
  );
}

/** Another reference of the battle to the emcee this one points at: an emcee is referenced once. */
export function findSameEmceeReference(
  references: EditableVerseReference[],
  reference: EditableVerseReference
): EditableVerseReference | undefined {
  if (reference.kind !== 'highlight-emcee' || !reference.targetEmceeId) {
    return undefined;
  }

  return references.find(
    (other) =>
      other.id !== reference.id &&
      other.kind === 'highlight-emcee' &&
      other.targetEmceeId === reference.targetEmceeId
  );
}

type MissingTarget = { field: keyof EditableVerseReference; label: string };

const LINE_TARGETS: MissingTarget[] = [
  { field: 'targetBattleId', label: 'target battle' },
  { field: 'targetLineId', label: 'target line' },
];
const VERSE_GROUP_TARGETS: MissingTarget[] = [
  { field: 'targetVerseGroupId', label: 'target verse group' },
];

const TARGETS_BY_KIND: Record<VerseReferenceKind, MissingTarget[]> = {
  'line-reference': LINE_TARGETS,
  'line-parody': LINE_TARGETS,
  'line-verse-group': VERSE_GROUP_TARGETS,
  'highlight-verse-group': VERSE_GROUP_TARGETS,
  'verse-group-parody': VERSE_GROUP_TARGETS,
  'highlight-emcee': [{ field: 'targetEmceeId', label: 'emcee' }],
  'highlight-league': [{ field: 'targetLeagueId', label: 'league' }],
  'highlight-battle': [{ field: 'targetBattleId', label: 'battle' }],
  'highlight-event': [{ field: 'targetEventId', label: 'event' }],
  external: [
    { field: 'externalLabel', label: 'label' },
    { field: 'externalUrl', label: 'URL' },
  ],
};

/** The fields still to be filled in. A reference with any of them stops the save. */
export function getMissingTargets(reference: EditableVerseReference): MissingTarget[] {
  return TARGETS_BY_KIND[reference.kind].filter(
    ({ field }) => !String(reference[field] ?? '').trim()
  );
}

export function listMissingTargets(missing: MissingTarget[]): string {
  return missing.map(({ label }) => label).join(' or ');
}

export function isReferenceComplete(reference: EditableVerseReference): boolean {
  return getMissingTargets(reference).length === 0;
}

export function formatReferenceSummary(
  reference: EditableVerseReference,
  options?: {
    lineLabel?: (lineId: number) => string;
    groupLabel?: (groupId: string) => string;
  }
): string {
  const lineLabel = options?.lineLabel ?? ((id) => `Line ${id}`);
  const groupLabel = options?.groupLabel ?? ((id) => `Group ${id.slice(0, 8)}`);

  const missing = getMissingTargets(reference);
  if (missing.length > 0) {
    return `No ${listMissingTargets(missing)}`;
  }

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
