import { JUDGING_ROUND } from '@battlerapph/utils';
import {
  colorMulti,
  findRhymingMulti,
  getOtherMultis,
  getWords,
  readSyllables,
  soundOf,
  toRhymeKey,
  type MultiMatch,
  type SoundBook,
  type SoundedSyllable,
  type Word,
} from '@/pages/Verses/lib/multis';
import {
  createRhymeTagId,
  type EditableLineRhymeTag,
  type RhymeColorId,
  type SyllableSpan,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/**
 * With only three distinct sounds, shorter or more distant matches are mostly chance, and more
 * so in the middle of a phrase. The measurements are in the openspec change
 * find-multis-anywhere-in-line, design.md.
 */
export const SHORTEST_DRAFT = 3;
export const SHORTEST_DRAFT_INSIDE_PHRASE = 5;
export const DRAFT_LINE_DISTANCE = 2;
const DISTINCT_SOUNDS = 3;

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

/** After a word that ends a phrase: punctuation, but not the hyphen of "ba-battle". */
const PHRASE_END = /^["'”’]*(?:[,.;:?!…)]+(?![\p{L}\p{N}])|\s*[(–—]|\s+-\s)/u;
const HAS_WORDS = /[\p{L}\p{N}]/u;

type ReadLine = {
  line: EditableVerseLine;
  syllables: SoundedSyllable[];
  rhymeKeys: (string | null)[];
  words: Word[];
  /** Per syllable: the index of the word it ends, or -1 inside a word. */
  endedWords: number[];
  endsPhrase: boolean[];
  /** Syllables that cannot be in a draft: in a saved multi, or left out before. */
  isReserved: boolean[];
};

function prepareLine(
  line: EditableVerseLine,
  tags: EditableLineRhymeTag[],
  leftOut: SyllableSpan[],
  book: SoundBook
): ReadLine {
  const syllables = readLine(line, tags, book);
  const words = getWords(line.text);
  const tagEnds = new Set(tags.map((tag) => tag.syllables.at(-1)?.end));
  const reserved = [...tags.flatMap((tag) => tag.syllables), ...leftOut];
  return {
    line,
    syllables,
    rhymeKeys: syllables.map((syllable) => toRhymeKey(syllable.sound)),
    words,
    endedWords: syllables.map(({ end }) => words.findIndex((word) => word.end === end)),
    endsPhrase: syllables.map(({ end }) => {
      const rest = line.text.slice(end);
      return tagEnds.has(end) || PHRASE_END.test(rest) || !HAS_WORDS.test(rest);
    }),
    isReserved: syllables.map((syllable) => reserved.some((span) => isOverlapping(span, syllable))),
  };
}

const isOverlapping = (a: SyllableSpan, b: SyllableSpan) => a.start < b.end && b.start < a.end;

/** A part of a line: `count` syllables up to and including the one at index `end`. */
type Side = { read: ReadLine; end: number; isDrafted: boolean };
type Pair = { sides: [Side, Side]; count: number; phraseEnds: number; distance: number };

/** Whether both parts are the same words: a repeat, not a rhyme. */
function isRepeat([a, b]: [Side, Side], count: number): boolean {
  let [word, other] = [a.read.endedWords[a.end]!, b.read.endedWords[b.end]!];
  let start = Infinity;
  while (
    word >= 0 &&
    other >= 0 &&
    a.read.words[word]!.text.toLowerCase() === b.read.words[other]!.text.toLowerCase()
  ) {
    start = a.read.words[word]!.start;
    word -= 1;
    other -= 1;
  }
  return a.read.syllables[a.end - count + 1]!.start >= start;
}

function isMulti({ sides, phraseEnds }: Pair, count: number): boolean {
  const isLongEnough =
    phraseEnds === 2
      ? count >= SHORTEST_DRAFT
      : count >= SHORTEST_DRAFT_INSIDE_PHRASE &&
        new Set(sides[0].read.rhymeKeys.slice(sides[0].end - count + 1, sides[0].end + 1)).size ===
          DISTINCT_SOUNDS;
  return isLongEnough && !isRepeat(sides, count);
}

/** Every two parts of these lines, or of this one line, that rhyme. */
function findPairs(
  a: ReadLine,
  b: ReadLine,
  distance: number,
  canDraft: FindOptions['canDraft']
): Pair[] {
  const pairs: Pair[] = [];
  const canDraftA = canDraft(a.line, b.line);
  const canDraftB = canDraft(b.line, a.line);
  if (!canDraftA && !canDraftB) {
    return pairs;
  }
  for (let end = 0; end < a.syllables.length; end += 1) {
    for (let other = a === b ? end + 1 : 0; other < b.syllables.length; other += 1) {
      const sides: [Side, Side] = [
        { read: a, end, isDrafted: canDraftA && !a.isReserved[end] },
        { read: b, end: other, isDrafted: canDraftB && !b.isReserved[other] },
      ];
      if (
        !sides.some((side) => side.isDrafted) ||
        sides.some((side) => side.read.endedWords[side.end] === -1)
      ) {
        continue;
      }
      const longest = Math.min(end + 1, a === b ? other - end : other + 1);
      let count = 0;
      while (
        count < longest &&
        a.rhymeKeys[end - count] !== null &&
        a.rhymeKeys[end - count] === b.rhymeKeys[other - count]
      ) {
        count += 1;
      }
      const phraseEnds = sides.filter((side) => side.read.endsPhrase[side.end]).length;
      const pair = { sides, count, phraseEnds, distance };
      if (count > 0 && isMulti(pair, count)) {
        pairs.push(pair);
      }
    }
  }
  return pairs;
}

type Part = { from: number; to: number };

/** How many syllables up to this end are free, or already the draft that ends there. */
function countRoom({ read, end }: Side, parts: Part[]): number {
  let count = 0;
  while (
    count <= end &&
    !read.isReserved[end - count] &&
    !parts.some(({ from, to }) => to !== end && from <= end - count && end - count <= to)
  ) {
    count += 1;
  }
  return count;
}

type FindOptions = {
  lines: EditableVerseLine[];
  tags: EditableLineRhymeTag[];
  book: SoundBook;
  /** Whether `line` may get a draft for rhyming with `other`, which can be the same line. */
  canDraft: (line: EditableVerseLine, other: EditableVerseLine) => boolean;
  /** The parts of a line that may not be drafted again. */
  getLeftOut?: (line: EditableVerseLine) => SyllableSpan[];
};

/**
 * The parts of lines that rhyme with another part of the line or of one close by, by the same
 * speaker in the same round. The best pairs are placed first; a pair without room on both sides
 * is dropped, so that no draft rhymes with something that is not offered.
 */
export function findMultis({
  lines,
  tags,
  book,
  canDraft,
  getLeftOut = () => [],
}: FindOptions): DraftMulti[] {
  const tagsByLine = new Map<number, EditableLineRhymeTag[]>();
  for (const tag of tags) {
    tagsByLine.set(tag.lineId, [...(tagsByLine.get(tag.lineId) ?? []), tag]);
  }
  const shown = lines
    .filter((line) => !line.hidden)
    .map((line) => prepareLine(line, tagsByLine.get(line.id) ?? [], getLeftOut(line), book));

  const pairs = shown.flatMap((read, index) =>
    read.line.roundNumber === JUDGING_ROUND
      ? []
      : shown
          .slice(index, index + DRAFT_LINE_DISTANCE + 1)
          .flatMap((other, distance) =>
            other.line.speaker.trim() === read.line.speaker.trim() &&
            other.line.roundNumber === read.line.roundNumber
              ? findPairs(read, other, distance, canDraft)
              : []
          )
  );
  pairs.sort((a, b) => b.phraseEnds - a.phraseEnds || b.count - a.count || a.distance - b.distance);

  const partsByLine = new Map(shown.map((read) => [read, [] as Part[]]));
  for (const pair of pairs) {
    const drafted = pair.sides.filter((side) => side.isDrafted);
    const count = Math.min(
      pair.count,
      ...drafted.map((side) => countRoom(side, partsByLine.get(side.read)!))
    );
    if (count === 0 || !isMulti(pair, count)) {
      continue;
    }
    for (const { read, end } of drafted) {
      const parts = partsByLine.get(read)!;
      const from = end - count + 1;
      const part = parts.find(({ to }) => to === end);
      if (part) {
        part.from = Math.min(part.from, from);
      } else {
        parts.push({ from, to: end });
      }
    }
  }

  return shown.flatMap((read) =>
    partsByLine
      .get(read)!
      .sort((a, b) => a.from - b.from)
      .map(({ from, to }) => ({
        id: createRhymeTagId(),
        lineUid: read.line.uid ?? '',
        lineId: read.line.id,
        syllables: read.syllables
          .slice(from, to + 1)
          .map(({ word, start, end, sound }) => ({ word, start, end, sound })),
        isTicked: true,
        isCorrected: false,
      }))
  );
}

const isOverlappingDraft = (a: DraftMulti, b: DraftMulti) =>
  a.lineUid === b.lineUid &&
  a.syllables.some((syllable) => b.syllables.some((other) => isOverlapping(syllable, other)));

/** Changes one draft. Only one of two overlapping multis can be shown, so the others give way. */
export function updateDraft(
  drafts: DraftMulti[],
  id: string,
  patch: Partial<DraftMulti>
): DraftMulti[] {
  const updated = drafts.map((draft) => (draft.id === id ? { ...draft, ...patch } : draft));
  const changed = updated.find((draft) => draft.id === id);
  return changed?.isTicked
    ? updated.map((draft) =>
        draft !== changed && isOverlappingDraft(draft, changed)
          ? { ...draft, isTicked: false }
          : draft
      )
    : updated;
}

const isWordAt = (text: string, word: string, start: number, end: number) =>
  text.slice(start, end).toLowerCase() === word.toLowerCase();

const isSameMulti = (a: DraftMulti, b: DraftMulti) =>
  a.lineUid === b.lineUid &&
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
  const indexById = new Map(lines.map((line, index) => [line.id, index]));
  return [
    ...corrected,
    ...found
      .filter((draft) => !corrected.some((item) => isOverlappingDraft(item, draft)))
      .map((draft) => {
        const before = previous.find((item) => isSameMulti(item, draft));
        return before ? { ...draft, id: before.id, isTicked: before.isTicked } : draft;
      }),
  ].sort(
    (a, b) =>
      indexById.get(a.lineId)! - indexById.get(b.lineId)! ||
      a.syllables[0]!.start - b.syllables[0]!.start
  );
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
