/**
 * The validation and clean-up the NestJS API ran before storing a battle's
 * verse lines, verse groups, rhyme tags and references (battle.service.ts
 * `updateVerses`, `normalizeVerseGroups`, `normalizeRhymeTags`,
 * `normalizeReferences`). `save_battle_verses` stores whatever it is handed, so
 * this runs in the browser first and throws a readable Error on bad input.
 */
import type {
  LineRhymeTagJson,
  VerseLineJson,
  VerseReferenceKind,
  VerseReferenceScope,
} from '@/types/database';

export const RHYME_TAG_COLORS = [
  'red',
  'blue',
  'green',
  'purple',
  'cyan',
  'orange',
  'pink',
] as const;

const VERSE_LINE_PREFIX = 'vln';

const SCOPES: VerseReferenceScope[] = ['line', 'verse-group', 'highlight'];
const KINDS: VerseReferenceKind[] = [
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
];

const LINE_SCOPE_KINDS = new Set<string>([
  'line-reference',
  'line-parody',
  'line-verse-group',
  'external',
]);
const VERSE_GROUP_SCOPE_KINDS = new Set<string>(['verse-group-parody', 'external']);
const HIGHLIGHT_SCOPE_KINDS = new Set<string>([
  'highlight-emcee',
  'highlight-league',
  'highlight-battle',
  'highlight-event',
  'highlight-verse-group',
  'external',
]);

export class VerseValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VerseValidationError';
  }
}

export interface VerseLineInput {
  id: number;
  uid?: string | null;
  timestamp: number;
  roundNumber?: number | null;
  speaker: string;
  text: string;
  hidden?: boolean;
}

export interface VerseGroupInput {
  id: string;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  startLineUid?: string | null;
  endLineUid?: string | null;
  label?: string | null;
  explanation?: string | null;
  techniques?: string[] | null;
}

export interface RhymeSyllableInput {
  word: string;
  color: string;
  start: number;
  end: number;
  sound?: string;
}

export interface LineRhymeTagInput {
  id: string;
  lineId: number;
  syllables: RhymeSyllableInput[];
}

export interface VerseReferenceInput {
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
}

/** A verse group as `save_battle_verses` stores it. */
export interface VerseGroupJson {
  id: string;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  startLineUid?: string;
  endLineUid?: string;
  label?: string;
  explanation?: string;
  techniques: string[];
}

/** A reference as `save_battle_verses` stores it (`start`/`end` are the highlight span). */
export interface VerseReferenceJson {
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
}

export const generateLineUid = () => `${VERSE_LINE_PREFIX}_${crypto.randomUUID()}`;

const trimmed = (value: string | null | undefined) => value?.trim() || undefined;

/**
 * Trims every line, keeps (or reuses, or mints) its stable `uid`, and rejects
 * duplicate ids and lines without a speaker or text.
 */
export function normalizeVerseLines(
  verses: VerseLineInput[],
  existing: Pick<VerseLineJson, 'id' | 'uid'>[] = []
): VerseLineJson[] {
  const ids = verses.map((line) => line.id);
  if (new Set(ids).size !== ids.length) {
    throw new VerseValidationError('Verse line IDs must be unique');
  }

  const existingUidById = new Map(existing.map((line) => [line.id, line.uid]));

  const normalized = verses.map((line) => ({
    id: line.id,
    uid: line.uid?.trim() || existingUidById.get(line.id) || generateLineUid(),
    timestamp: line.timestamp,
    roundNumber: line.roundNumber ?? null,
    speaker: (line.speaker ?? '').trim(),
    text: (line.text ?? '').trim(),
    ...(line.hidden ? { hidden: true as const } : {}),
  }));

  if (normalized.some((line) => !line.speaker || !line.text)) {
    throw new VerseValidationError('Each verse line requires speaker and text');
  }

  return normalized;
}

export function normalizeVerseGroups(
  verseGroups: VerseGroupInput[],
  lineIds: Set<number>,
  lineUidById: Map<number, string>
): VerseGroupJson[] {
  const groupIds = new Set<string>();

  return verseGroups.map((group) => {
    const id = (group.id ?? '').trim();
    const speaker = (group.speaker ?? '').trim();

    if (!id) {
      throw new VerseValidationError('Each verse group requires an id');
    }
    if (groupIds.has(id)) {
      throw new VerseValidationError('Verse group IDs must be unique');
    }
    groupIds.add(id);

    if (!speaker) {
      throw new VerseValidationError('Each verse group requires a speaker');
    }
    if (group.startLineId > group.endLineId) {
      throw new VerseValidationError(`Verse group "${id}" has startLineId greater than endLineId`);
    }
    for (let lineId = group.startLineId; lineId <= group.endLineId; lineId += 1) {
      if (!lineIds.has(lineId)) {
        throw new VerseValidationError(`Verse group "${id}" references missing line id ${lineId}`);
      }
    }

    return {
      id,
      roundNumber: group.roundNumber,
      speaker,
      startLineId: group.startLineId,
      endLineId: group.endLineId,
      startLineUid: lineUidById.get(group.startLineId) ?? trimmed(group.startLineUid),
      endLineUid: lineUidById.get(group.endLineId) ?? trimmed(group.endLineUid),
      label: trimmed(group.label),
      explanation: trimmed(group.explanation),
      techniques: (group.techniques ?? []).map((technique) => technique.trim()).filter(Boolean),
    };
  });
}

export function normalizeRhymeTags(
  rhymeTags: LineRhymeTagInput[],
  lineIds: Set<number>,
  lineTextById: Map<number, string>
): LineRhymeTagJson[] {
  const tagIds = new Set<string>();
  const allowedColors = new Set<string>(RHYME_TAG_COLORS);

  return rhymeTags.map((tag) => {
    const id = (tag.id ?? '').trim();

    if (!id) {
      throw new VerseValidationError('Each rhyme tag requires an id');
    }
    if (tagIds.has(id)) {
      throw new VerseValidationError('Rhyme tag IDs must be unique');
    }
    tagIds.add(id);

    if (!lineIds.has(tag.lineId)) {
      throw new VerseValidationError(`Rhyme tag "${id}" references missing line id ${tag.lineId}`);
    }

    const lineText = lineTextById.get(tag.lineId) ?? '';

    if (!tag.syllables?.length) {
      throw new VerseValidationError(`Rhyme tag "${id}" requires at least one syllable`);
    }

    const syllables = tag.syllables.map((syllable, index) => {
      const word = (syllable.word ?? '').trim();
      const color = (syllable.color ?? '').trim().toLowerCase();

      if (!word) {
        throw new VerseValidationError(`Rhyme tag "${id}" syllable ${index + 1} requires a word`);
      }
      if (!allowedColors.has(color)) {
        throw new VerseValidationError(
          `Rhyme tag "${id}" syllable "${word}" has invalid color "${syllable.color}"`
        );
      }
      if (syllable.start < 0 || syllable.end <= syllable.start) {
        throw new VerseValidationError(`Rhyme tag "${id}" syllable "${word}" has an invalid span`);
      }
      if (syllable.end > lineText.length) {
        throw new VerseValidationError(
          `Rhyme tag "${id}" syllable "${word}" span exceeds line length`
        );
      }
      const slice = lineText.slice(syllable.start, syllable.end);
      if (slice.toLowerCase() !== word.toLowerCase()) {
        throw new VerseValidationError(
          `Rhyme tag "${id}" syllable "${word}" does not match line text at [${syllable.start}, ${syllable.end})`
        );
      }

      const sound = syllable.sound?.trim().toUpperCase();
      if (sound && !/^[AEIOU]$/.test(sound)) {
        throw new VerseValidationError(
          `Rhyme tag "${id}" syllable "${word}" has invalid sound "${syllable.sound}"`
        );
      }

      return {
        word,
        color,
        start: syllable.start,
        end: syllable.end,
        ...(sound ? { sound } : {}),
      };
    });

    return { id, lineId: tag.lineId, syllables };
  });
}

function normalizeScope(scope: string): VerseReferenceScope {
  const normalized = String(scope).trim().toLowerCase().replace(/_/g, '-');
  if ((SCOPES as string[]).includes(normalized)) {
    return normalized as VerseReferenceScope;
  }
  throw new VerseValidationError(`Invalid reference scope "${scope}"`);
}

function normalizeKind(kind: string): VerseReferenceKind {
  const normalized = String(kind).trim().toLowerCase().replace(/_/g, '-');
  if ((KINDS as string[]).includes(normalized)) {
    return normalized as VerseReferenceKind;
  }
  throw new VerseValidationError(`Invalid reference kind "${kind}"`);
}

/** Ids of the verse group targets a set of references points at. */
export function referencedVerseGroupIds(references: VerseReferenceInput[]): string[] {
  return [
    ...new Set(
      references
        .map((reference) => reference.targetVerseGroupId?.trim())
        .filter(Boolean) as string[]
    ),
  ];
}

export function normalizeReferences(
  references: VerseReferenceInput[],
  context: {
    sourceBattleId: string;
    lineIds: Set<number>;
    lineUidById: Map<number, string>;
    lineTextById: Map<number, string>;
    /** Groups of this battle as they will be after the save. */
    localVerseGroupIds: Set<string>;
    /** Every verse group id that may be targeted (this battle's and other battles'). */
    knownTargetVerseGroupIds: Set<string>;
  }
): VerseReferenceJson[] {
  const { sourceBattleId, lineIds, lineUidById, lineTextById } = context;
  const referenceIds = new Set<string>();

  return references.map((reference) => {
    const id = (reference.id ?? '').trim();

    if (!id) {
      throw new VerseValidationError('Each reference requires an id');
    }
    if (referenceIds.has(id)) {
      throw new VerseValidationError('Reference IDs must be unique');
    }
    referenceIds.add(id);

    const scope = normalizeScope(reference.scope);
    const kind = normalizeKind(reference.kind);
    const lineUid =
      reference.lineId != null
        ? (lineUidById.get(reference.lineId) ?? trimmed(reference.lineUid))
        : trimmed(reference.lineUid);

    if (scope === 'line') {
      if (!LINE_SCOPE_KINDS.has(kind)) {
        throw new VerseValidationError(
          `Reference "${id}" has invalid kind "${kind}" for line scope`
        );
      }
      if (reference.lineId == null || !lineIds.has(reference.lineId)) {
        throw new VerseValidationError(`Reference "${id}" requires a valid lineId for line scope`);
      }
    } else if (scope === 'verse-group') {
      if (!VERSE_GROUP_SCOPE_KINDS.has(kind)) {
        throw new VerseValidationError(
          `Reference "${id}" has invalid kind "${kind}" for verse-group scope`
        );
      }
      const verseGroupId = reference.verseGroupId?.trim();
      if (!verseGroupId || !context.localVerseGroupIds.has(verseGroupId)) {
        throw new VerseValidationError(
          `Reference "${id}" requires a valid verseGroupId for verse-group scope`
        );
      }
    } else {
      if (!HIGHLIGHT_SCOPE_KINDS.has(kind)) {
        throw new VerseValidationError(
          `Reference "${id}" has invalid kind "${kind}" for highlight scope`
        );
      }
      if (reference.lineId == null || !lineIds.has(reference.lineId)) {
        throw new VerseValidationError(
          `Reference "${id}" requires a valid lineId for highlight scope`
        );
      }
      const lineText = lineTextById.get(reference.lineId) ?? '';
      if (
        reference.start == null ||
        reference.end == null ||
        reference.start < 0 ||
        reference.end <= reference.start ||
        reference.end > lineText.length
      ) {
        throw new VerseValidationError(`Reference "${id}" has an invalid highlight span`);
      }
    }

    let targetLineUid = trimmed(reference.targetLineUid);
    let targetBattleId = trimmed(reference.targetBattleId);

    if (kind === 'line-reference' || kind === 'line-parody') {
      const inSourceBattle = reference.targetLineId != null && lineIds.has(reference.targetLineId);
      const crossBattle = Boolean(targetBattleId) && targetBattleId !== sourceBattleId;

      if (!inSourceBattle && !crossBattle) {
        throw new VerseValidationError(`Reference "${id}" requires a targetBattleId`);
      }
      if (crossBattle) {
        if (!targetLineUid) {
          throw new VerseValidationError(
            `Reference "${id}" requires targetLineUid for cross-battle line targets`
          );
        }
      } else if (reference.targetLineId == null) {
        throw new VerseValidationError(`Reference "${id}" requires a valid targetLineId`);
      } else {
        targetLineUid = lineUidById.get(reference.targetLineId) ?? targetLineUid;
        targetBattleId = undefined;
      }
    }

    if (
      kind === 'line-verse-group' ||
      kind === 'highlight-verse-group' ||
      kind === 'verse-group-parody'
    ) {
      const targetVerseGroupId = reference.targetVerseGroupId?.trim();
      if (!targetVerseGroupId || !context.knownTargetVerseGroupIds.has(targetVerseGroupId)) {
        throw new VerseValidationError(`Reference "${id}" requires a valid targetVerseGroupId`);
      }
    }

    if (kind === 'highlight-emcee' && !reference.targetEmceeId?.trim()) {
      throw new VerseValidationError(`Reference "${id}" requires a targetEmceeId`);
    }
    if (kind === 'highlight-league' && !reference.targetLeagueId?.trim()) {
      throw new VerseValidationError(`Reference "${id}" requires a targetLeagueId`);
    }
    if (kind === 'highlight-battle' && !reference.targetBattleId?.trim()) {
      throw new VerseValidationError(`Reference "${id}" requires a targetBattleId`);
    }
    if (kind === 'highlight-event' && !reference.targetEventId?.trim()) {
      throw new VerseValidationError(`Reference "${id}" requires a targetEventId`);
    }
    if (
      kind === 'external' &&
      (!reference.externalLabel?.trim() || !reference.externalUrl?.trim())
    ) {
      throw new VerseValidationError(`Reference "${id}" requires externalLabel and externalUrl`);
    }

    return {
      id,
      scope,
      kind,
      lineId: reference.lineId ?? undefined,
      lineUid,
      verseGroupId: trimmed(reference.verseGroupId),
      start: reference.start ?? undefined,
      end: reference.end ?? undefined,
      targetLineId: reference.targetLineId ?? undefined,
      targetLineUid,
      targetVerseGroupId: trimmed(reference.targetVerseGroupId),
      targetEmceeId: trimmed(reference.targetEmceeId),
      targetLeagueId: trimmed(reference.targetLeagueId),
      targetBattleId: targetBattleId || trimmed(reference.targetBattleId),
      targetEventId: trimmed(reference.targetEventId),
      externalLabel: trimmed(reference.externalLabel),
      externalUrl: trimmed(reference.externalUrl),
    };
  });
}

export interface BattleVersesSave {
  verses: VerseLineInput[];
  /** undefined leaves the battle's groups alone; null or [] clears them. */
  verseGroups?: VerseGroupInput[] | null;
  /** undefined leaves the rhyme tags alone; null or [] clears them. */
  rhymeTags?: LineRhymeTagInput[] | null;
  /** undefined leaves the references alone; null or [] clears them. */
  references?: VerseReferenceInput[] | null;
  /**
   * The battle's `versesRevision` the edits started from. The save fails with
   * `battle_verses_stale` when another save landed since.
   */
  expectedRevision: number;
}

/** The `save_battle_verses` arguments (null = leave alone, [] = clear). */
export interface SaveBattleVersesArgs {
  p_battle_id: string;
  p_verses: VerseLineJson[];
  p_rhyme_tags: LineRhymeTagJson[] | null;
  p_verse_groups: VerseGroupJson[] | null;
  p_references: VerseReferenceJson[] | null;
  p_expected_revision: number;
}

/**
 * Runs the whole `updateVerses` normalisation and returns the RPC arguments.
 * `externalVerseGroupIds` are the targeted verse group ids that exist in other
 * battles (looked up by the caller).
 */
export function buildSaveBattleVersesArgs(
  battleId: string,
  input: BattleVersesSave,
  existingLines: Pick<VerseLineJson, 'id' | 'uid'>[],
  externalVerseGroupIds: Set<string>,
  currentVerseGroupIds = new Set<string>()
): SaveBattleVersesArgs {
  const lines = normalizeVerseLines(input.verses, existingLines);
  const lineIds = new Set(lines.map((line) => line.id));
  const lineUidById = new Map(lines.map((line) => [line.id, line.uid] as const));
  const lineTextById = new Map(lines.map((line) => [line.id, line.text] as const));

  const verseGroups =
    input.verseGroups === undefined
      ? null
      : input.verseGroups === null || input.verseGroups.length === 0
        ? []
        : normalizeVerseGroups(input.verseGroups, lineIds, lineUidById);

  const rhymeTags =
    input.rhymeTags === undefined
      ? null
      : input.rhymeTags === null || input.rhymeTags.length === 0
        ? []
        : normalizeRhymeTags(input.rhymeTags, lineIds, lineTextById);

  // Groups this battle will have once saved: the new set when groups are being
  // replaced, else the ones already stored.
  const localVerseGroupIds =
    verseGroups === null ? currentVerseGroupIds : new Set(verseGroups.map((group) => group.id));

  const references =
    input.references === undefined
      ? null
      : input.references === null || input.references.length === 0
        ? []
        : normalizeReferences(input.references, {
            sourceBattleId: battleId,
            lineIds,
            lineUidById,
            lineTextById,
            localVerseGroupIds,
            knownTargetVerseGroupIds: new Set([...externalVerseGroupIds, ...localVerseGroupIds]),
          });

  return {
    p_battle_id: battleId,
    p_verses: lines,
    p_rhyme_tags: rhymeTags,
    p_verse_groups: verseGroups,
    p_references: references,
    p_expected_revision: input.expectedRevision,
  };
}
