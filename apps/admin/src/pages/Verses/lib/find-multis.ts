import { JUDGING_ROUND } from '@battlerapph/utils';
import {
  colorMulti,
  countRhymingEnd,
  findRhymingMulti,
  getOtherMultis,
  getWords,
  readSyllables,
  soundOf,
  type MultiMatch,
  type SoundBook,
  type SoundedSyllable,
} from '@/pages/Verses/lib/multis';
import {
  createRhymeTagId,
  type EditableLineRhymeTag,
  type RhymeColorId,
  type SyllableSpan,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/**
 * With only three distinct sounds, shorter or more distant matches are mostly chance. The
 * measurements are in the openspec change auto-highlight-multis, design.md.
 */
export const SHORTEST_DRAFT = 3;
export const DRAFT_LINE_DISTANCE = 2;

/** A multi that was found but not approved; it is never saved. */
export type DraftMulti = {
  id: string;
  lineUid: string;
  lineId: number;
  syllables: (SoundedSyllable & { color?: RhymeColorId })[];
  isTicked: boolean;
  /** Changed by the admin, so a later search keeps it. */
  isCorrected: boolean;
};

/** Changes when a line has to be looked at again. */
export function getLineSignature(line: EditableVerseLine): string {
  return JSON.stringify([line.text.trim(), line.speaker.trim(), line.roundNumber]);
}

/** The line as it is said. A multi on it was checked by an admin, so its sounds win. */
function readLine(line: EditableVerseLine, tags: EditableLineRhymeTag[], book: SoundBook) {
  const tagged = tags.flatMap((tag) =>
    tag.syllables.map((syllable) => ({ ...syllable, sound: soundOf(syllable) }))
  );
  const rest = readSyllables(line.text, book).filter(
    ({ start, end }) => !tagged.some((syllable) => syllable.start < end && start < syllable.end)
  );
  return [...tagged, ...rest].sort((a, b) => a.start - b.start);
}

/** Whether the line already has a multi on any of these syllables. */
export function hasMultiAt(
  tags: EditableLineRhymeTag[],
  lineId: number,
  spans: SyllableSpan[]
): boolean {
  return getOtherMultis(tags, lineId, spans).length < tags.length;
}

/** How many syllables the two lines have in the words they both end with. */
function countRepeatedEnd(a: string, b: string, syllables: SoundedSyllable[]): number {
  const words = getWords(a);
  const others = getWords(b);
  let start = Infinity;
  while (words.length > 0 && others.length > 0) {
    const word = words.pop()!;
    if (word.text.toLowerCase() !== others.pop()!.text.toLowerCase()) {
      break;
    }
    start = word.start;
  }
  return syllables.filter((syllable) => syllable.start >= start).length;
}

const toSound = (syllable: SoundedSyllable) => syllable.sound;

type FindOptions = {
  lines: EditableVerseLine[];
  tags: EditableLineRhymeTag[];
  book: SoundBook;
  /** Whether `line` may get a draft for rhyming with `other`. */
  canDraft: (line: EditableVerseLine, other: EditableVerseLine) => boolean;
};

/** The line endings that rhyme with a line close by, by the same speaker in the same round. */
export function findMultis({ lines, tags, book, canDraft }: FindOptions): DraftMulti[] {
  const tagsByLine = new Map<number, EditableLineRhymeTag[]>();
  for (const tag of tags) {
    tagsByLine.set(tag.lineId, [...(tagsByLine.get(tag.lineId) ?? []), tag]);
  }
  const shown = lines.filter((line) => !line.hidden);
  const readings = new Map<number, SoundedSyllable[]>();
  const read = (line: EditableVerseLine) => {
    const reading = readings.get(line.id) ?? readLine(line, tagsByLine.get(line.id) ?? [], book);
    readings.set(line.id, reading);
    return reading;
  };

  return shown.flatMap((line, index) => {
    if (line.roundNumber === JUDGING_ROUND) {
      return [];
    }
    let longest = 0;
    for (const other of shown.slice(
      Math.max(0, index - DRAFT_LINE_DISTANCE),
      index + DRAFT_LINE_DISTANCE + 1
    )) {
      if (
        other.id === line.id ||
        other.speaker.trim() !== line.speaker.trim() ||
        other.roundNumber !== line.roundNumber ||
        !canDraft(line, other)
      ) {
        continue;
      }
      const syllables = read(line);
      const count = countRhymingEnd(syllables.map(toSound), read(other).map(toSound));
      if (count > longest && count > countRepeatedEnd(line.text, other.text, syllables)) {
        longest = count;
      }
    }
    if (longest < SHORTEST_DRAFT) {
      return [];
    }

    const syllables = read(line)
      .slice(-longest)
      .map(({ word, start, end, sound }) => ({ word, start, end, sound }));
    if (hasMultiAt(tags, line.id, syllables)) {
      return [];
    }
    return [
      {
        id: createRhymeTagId(),
        lineUid: line.uid ?? '',
        lineId: line.id,
        syllables,
        isTicked: true,
        isCorrected: false,
      },
    ];
  });
}

const isWordAt = (text: string, word: string, start: number, end: number) =>
  text.slice(start, end).toLowerCase() === word.toLowerCase();

const isSameMulti = (a: DraftMulti, b: DraftMulti) =>
  a.syllables.length === b.syllables.length &&
  a.syllables.every(
    (syllable, index) =>
      syllable.start === b.syllables[index]!.start && syllable.sound === b.syllables[index]!.sound
  );

/** Replaces the waiting drafts with a new search, keeping what the admin did to them. */
export function mergeDrafts(
  previous: DraftMulti[],
  found: DraftMulti[],
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): DraftMulti[] {
  const lineByUid = new Map(lines.map((line) => [line.uid, line]));
  const corrected = previous.flatMap((draft) => {
    const line = draft.isCorrected ? lineByUid.get(draft.lineUid) : undefined;
    const isUsable =
      line &&
      !line.hidden &&
      draft.syllables.every(({ word, start, end }) => isWordAt(line.text, word, start, end)) &&
      !hasMultiAt(tags, line.id, draft.syllables);
    return isUsable ? [{ ...draft, lineId: line.id }] : [];
  });
  const correctedUids = new Set(corrected.map((draft) => draft.lineUid));
  const indexById = new Map(lines.map((line, index) => [line.id, index]));
  return [
    ...corrected,
    ...found
      .filter((draft) => !correctedUids.has(draft.lineUid))
      .map((draft) => {
        const before = previous.find((item) => item.lineUid === draft.lineUid);
        return before && isSameMulti(before, draft)
          ? { ...draft, id: before.id, isTicked: before.isTicked }
          : draft;
      }),
  ].sort((a, b) => indexById.get(a.lineId)! - indexById.get(b.lineId)!);
}

export type ColoredDraft = {
  draft: DraftMulti;
  tag: EditableLineRhymeTag;
  match: MultiMatch | null;
};

/**
 * Colours the drafts from top to bottom, each after the saved multis and the ticked drafts
 * before it. Colours the admin picked stay. The match also looks at the drafts below.
 */
export function colorDrafts(
  drafts: DraftMulti[],
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): ColoredDraft[] {
  const colored: EditableLineRhymeTag[] = [];
  const tickedTags = [...tags];
  for (const draft of drafts) {
    const { colors } = colorMulti(
      draft.syllables.map((syllable) => syllable.sound),
      draft.lineId,
      tickedTags,
      lines
    );
    const tag = {
      id: draft.id,
      lineId: draft.lineId,
      syllables: draft.syllables.map((syllable, index) => ({
        ...syllable,
        color: syllable.color ?? colors[index]!,
      })),
    };
    colored.push(tag);
    if (draft.isTicked) {
      tickedTags.push(tag);
    }
  }
  return drafts.map((draft, index) => ({
    draft,
    tag: colored[index]!,
    match: findRhymingMulti(
      draft.syllables.map((syllable) => syllable.sound),
      draft.lineId,
      tickedTags.filter((tag) => tag.id !== draft.id),
      lines
    ),
  }));
}
