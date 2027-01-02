import { JUDGING_ROUND } from '@battlerapph/utils';
import {
  colorMulti,
  findRhymingMulti,
  getOtherMultis,
  getPalette,
  getWords,
  readSyllables,
  soundOf,
  toRhymeKey,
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
 * so in the middle of a phrase. The measurements are in the openspec changes
 * find-multis-anywhere-in-line and find-multis-before-rhyming-ends, design.md.
 */
export const SHORTEST_DRAFT = 3;
export const SHORTEST_DRAFT_INSIDE_PHRASE = 5;
export const DRAFT_LINE_DISTANCE = 2;
const DISTINCT_SOUNDS = 3;
/** Before a rhyming end: how far apart two parts may start, and their fewest distinct sounds. */
const POSSIBLE_OFFSET = 2;
const POSSIBLE_DISTINCT_SOUNDS = 2;

/** Syllables of a possible multi with the same `group` rhyme with each other. */
export type DraftSyllable = SoundedSyllable & { color?: RhymeColorId; group?: string };

/** A line and where its last syllable ends. */
type LineEnd = { lineUid: string; end: number };

/** A multi that was found but not approved; it is never saved. */
export type DraftMulti = {
  id: string;
  lineUid: string;
  lineId: number;
  syllables: DraftSyllable[];
  isTicked: boolean;
  /** The end of another line that it rhymes with for certain; see `getCertainty`. */
  rhymesWith?: LineEnd;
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
  /** Each syllable's own rhyme group; that of a saved multi's syllable is known to `colorDrafts`. */
  groups: string[];
};

const SAVED_GROUP = 'saved:';
const toSavedGroup = (tag: EditableLineRhymeTag, index: number) =>
  `${SAVED_GROUP}${tag.id}:${index}`;

function prepareLine(
  line: EditableVerseLine,
  tags: EditableLineRhymeTag[],
  leftOut: SyllableSpan[],
  book: SoundBook
): ReadLine {
  const syllables = readLine(line, tags, book);
  const words = getWords(line.text);
  const tagEnds = new Set(tags.map((tag) => tag.syllables.at(-1)?.end));
  const savedGroups = new Map(
    tags.flatMap((tag) =>
      tag.syllables.map((syllable, index) => [syllable.start, toSavedGroup(tag, index)] as const)
    )
  );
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
    groups: syllables.map(
      ({ start }) => savedGroups.get(start) ?? `${line.uid ?? line.id}:${start}`
    ),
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

type Part = { from: number; to: number; isPossible?: boolean; rhymesWith?: LineEnd };

type CodaKind = 'open' | 'nasal' | 'stop' | 'hiss' | 'other';

/** The consonants a syllable ends with, and what kind they are; a syllable can end open. */
function getCoda({ word }: SyllableSpan) {
  const coda = /[aeiouy]([^aeiouy]*)$/.exec(word.toLowerCase().replace(/[^a-z]/g, ''))?.[1] ?? '';
  const kinds = [
    ['open', /^$/],
    ['nasal', /^[nm]/],
    ['stop', /^[pbtdkgcq]/],
    ['hiss', /^[szfvhjx]/],
  ] as const;
  const kind: CodaKind = kinds.find(([, pattern]) => pattern.test(coda))?.[0] ?? 'other';
  return { coda, kind };
}

const getOnset = ({ word }: SyllableSpan) => /^[^aeiou]*/.exec(word.toLowerCase())![0];

/**
 * From here on at least 95% of the line endings that match are no coincidence. With three vowel
 * sounds most matches are, so the consonants decide. Do not change a weight or the limit without
 * measuring again: see the openspec change trust-rhymes-with, design.md.
 */
const CERTAIN = 2.7;
/** Many words end open or in -n or -ng, so those say the least. */
const MATCHING_CODA: Record<CodaKind, number> = {
  open: 0.2,
  nasal: 0.9,
  stop: 1.9,
  hiss: 1.9,
  other: 1.9,
};

function getCertainty(a: ReadLine, b: ReadLine, distance: number): number {
  const wordAt = (read: ReadLine, { start, end }: SyllableSpan) =>
    read.words.find((word) => word.start <= start && end <= word.end)?.text.toLowerCase();
  if (a.words.at(-1)?.text.toLowerCase() === b.words.at(-1)?.text.toLowerCase()) {
    return 0;
  }
  let different = 0;
  let score = 0.3 - 0.25 * (distance - 1);
  score -= 0.1 * Math.min(Math.abs(a.syllables.length - b.syllables.length), 6);
  for (let back = 1; back <= Math.min(a.syllables.length, b.syllables.length); back += 1) {
    const key = a.rhymeKeys.at(-back);
    if (key == null || key !== b.rhymeKeys.at(-back)) {
      break;
    }
    const [one, other] = [a.syllables.at(-back)!, b.syllables.at(-back)!];
    const [coda, otherCoda] = [getCoda(one), getCoda(other)];
    if (back === 1 && coda.coda === otherCoda.coda) {
      score += 1.1;
    }
    if (wordAt(a, one) !== wordAt(b, other)) {
      different += 1;
      if (coda.kind === otherCoda.kind) {
        score += MATCHING_CODA[coda.kind];
      }
      if (getOnset(one) === getOnset(other)) {
        score += 0.4;
      }
    }
  }
  return different < SHORTEST_DRAFT ? 0 : score;
}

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

/** Which syllables rhyme with each other, across any number of lines. */
function createGroups() {
  const parents = new Map<string, string>();
  const find = (group: string): string => {
    const parent = parents.get(group);
    return parent === undefined ? group : find(parent);
  };
  return {
    find,
    join(a: string, b: string) {
      // A saved multi's colour is fixed, so it leads its group.
      const [child, parent] = find(a).startsWith(SAVED_GROUP) ? [b, a] : [a, b];
      if (find(child) !== find(parent)) {
        parents.set(find(child), find(parent));
      }
    },
  };
}

type PossibleSide = { read: ReadLine; parts: Part[]; canDraft: boolean };

/** Whether this syllable is free for a draft, only good to rhyme with, or in another draft. */
function getUse({ read, parts, canDraft }: PossibleSide, index: number) {
  if (parts.some(({ from, to, isPossible }) => !isPossible && from <= index && index <= to)) {
    return 'taken';
  }
  return canDraft && !read.isReserved[index] ? 'free' : 'partner';
}

/** Adds a possible multi, joined with those on its line that it overlaps. */
function addPossible(parts: Part[], added: Part) {
  const isApart = ({ from, to, isPossible }: Part) =>
    !isPossible || to < added.from || added.to < from;
  const overlapping = parts.filter((part) => !isApart(part));
  const joined = {
    from: Math.min(added.from, ...overlapping.map((part) => part.from)),
    to: Math.max(added.to, ...overlapping.map((part) => part.to)),
    isPossible: true,
  };
  parts.splice(0, parts.length, ...parts.filter(isApart), joined);
}

/**
 * Where two lines in a row rhyme at the end, they often rhyme before it too. Such a match is
 * short and mostly chance, so it is only a possible multi, and needs about the same place.
 */
function addPossibleMultis(
  a: PossibleSide,
  b: PossibleSide,
  groups: ReturnType<typeof createGroups>
) {
  const keys = a.read.rhymeKeys;
  const others = b.read.rhymeKeys;
  const isRhyme = (index: number, other: number) =>
    keys[index] != null && keys[index] === others[other];

  let ending = 0;
  while (isRhyme(keys.length - 1 - ending, others.length - 1 - ending)) {
    ending += 1;
  }
  if (ending < SHORTEST_DRAFT || (!a.canDraft && !b.canDraft)) {
    return;
  }

  const addRun = (from: number, offset: number, count: number) => {
    const indexes = Array.from({ length: count }, (_, index) => from + index);
    const uses = [getUse(a, from), getUse(b, from + offset)];
    const word = (read: ReadLine, index: number) => read.syllables[index]!.word.toLowerCase();
    if (
      count < SHORTEST_DRAFT ||
      !uses.includes('free') ||
      new Set(indexes.map((index) => keys[index])).size < POSSIBLE_DISTINCT_SOUNDS ||
      indexes.every((index) => word(a.read, index) === word(b.read, index + offset))
    ) {
      return;
    }
    indexes.forEach((index) => groups.join(a.read.groups[index]!, b.read.groups[index + offset]!));
    if (uses[0] === 'free') {
      addPossible(a.parts, { from, to: from + count - 1 });
    }
    if (uses[1] === 'free') {
      addPossible(b.parts, { from: from + offset, to: from + offset + count - 1 });
    }
  };

  for (let offset = -POSSIBLE_OFFSET; offset <= POSSIBLE_OFFSET; offset += 1) {
    const first = Math.max(0, -offset);
    const last = Math.min(keys.length, others.length - offset) - ending;
    let from = first;
    let use = '';
    for (let index = first; index <= last; index += 1) {
      const isInRun = index < last && isRhyme(index, index + offset);
      const nextUse = isInRun ? `${getUse(a, index)} ${getUse(b, index + offset)}` : '';
      if (nextUse !== use) {
        if (use && !use.includes('taken')) {
          addRun(from, offset, index - from);
        }
        from = index;
        use = nextUse;
      }
    }
  }
}

/** Whether both lines are read together: the same speaker in the same round, not judging. */
const isSamePassage = ({ line }: ReadLine, { line: other }: ReadLine) =>
  line.roundNumber !== JUDGING_ROUND &&
  line.roundNumber === other.roundNumber &&
  line.speaker.trim() === other.speaker.trim();

/** Gives the drafts that end a line the line ending they rhyme with for certain. */
function markCertain(shown: ReadLine[], partsByLine: Map<ReadLine, Part[]>) {
  const getEnd = (read: ReadLine): LineEnd => ({
    lineUid: read.line.uid ?? '',
    end: read.syllables.at(-1)?.end ?? 0,
  });
  const getEndPart = (read: ReadLine) =>
    partsByLine.get(read)!.find(({ to }) => to === read.syllables.length - 1);
  const isMultiAtEnd = (read: ReadLine) =>
    getEndPart(read) !== undefined || read.groups.at(-1)?.startsWith(SAVED_GROUP);

  shown.forEach((read, index) => {
    const part = getEndPart(read);
    if (!part) {
      return;
    }
    let best = CERTAIN;
    for (let distance = 1; distance <= DRAFT_LINE_DISTANCE; distance += 1) {
      for (const other of [shown[index - distance], shown[index + distance]]) {
        const certainty =
          other && isSamePassage(read, other) && isMultiAtEnd(other)
            ? getCertainty(read, other, distance)
            : 0;
        if (certainty >= best && (certainty > best || !part.rhymesWith)) {
          best = certainty;
          part.rhymesWith = getEnd(other!);
        }
      }
    }
  });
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
            isSamePassage(read, other) ? findPairs(read, other, distance, canDraft) : []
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

  markCertain(shown, partsByLine);

  const groups = createGroups();
  shown.slice(1).forEach((read, index) => {
    const before = shown[index]!;
    if (isSamePassage(before, read)) {
      addPossibleMultis(
        {
          read: before,
          parts: partsByLine.get(before)!,
          canDraft: canDraft(before.line, read.line),
        },
        { read, parts: partsByLine.get(read)!, canDraft: canDraft(read.line, before.line) },
        groups
      );
    }
  });

  return shown.flatMap((read) =>
    partsByLine
      .get(read)!
      .sort((a, b) => a.from - b.from)
      .map(({ from, to, isPossible = false, rhymesWith }) => ({
        id: createRhymeTagId(),
        lineUid: read.line.uid ?? '',
        lineId: read.line.id,
        syllables: read.syllables.slice(from, to + 1).map(({ word, start, end, sound }, index) => ({
          word,
          start,
          end,
          sound,
          ...(isPossible ? { group: groups.find(read.groups[from + index]!) } : {}),
        })),
        isTicked: rhymesWith !== undefined,
        rhymesWith,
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

/** Ticks or unticks all of these. Of two that overlap, the one already ticked stays. */
export function tickAll(drafts: DraftMulti[], isTicked: boolean): DraftMulti[] {
  if (!isTicked) {
    return drafts.map((draft) => ({ ...draft, isTicked }));
  }
  const ticked = drafts.filter((draft) => draft.isTicked);
  for (const draft of drafts) {
    if (!draft.isTicked && !ticked.some((other) => isOverlappingDraft(draft, other))) {
      ticked.push(draft);
    }
  }
  const ids = new Set(ticked.map((draft) => draft.id));
  return drafts.map((draft) => ({ ...draft, isTicked: ids.has(draft.id) }));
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
        if (before) {
          const isAsCertain = !before.rhymesWith === !draft.rhymesWith;
          return {
            ...draft,
            id: before.id,
            isTicked: isAsCertain ? before.isTicked : draft.isTicked,
          };
        }
        // It can come back longer after its neighbour was approved; unticked stays unticked.
        const isLeftOut = previous.some(
          (item) => !item.isTicked && item.rhymesWith && isOverlappingDraft(item, draft)
        );
        return isLeftOut ? { ...draft, isTicked: false } : draft;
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
  /** The multis it rhymes with. */
  partners: EditableLineRhymeTag[];
  /** Whether it rhymes with its partner for certain; otherwise it may be a coincidence. */
  isCertain: boolean;
};

const isPossibleMulti = (draft: DraftMulti) => draft.syllables.some((syllable) => syllable.group);

/** One colour per rhyme group; the other syllables get colours of their own. */
function colorByGroup(
  draft: DraftMulti,
  groupColors: Map<string, RhymeColorId>,
  palette: RhymeColorId[]
): RhymeColorId[] {
  const colors = draft.syllables.map(
    ({ color, group }) => color ?? (group ? groupColors.get(group) : undefined)
  );
  draft.syllables.forEach(({ group }, index) => {
    const known = colors[index] ?? (group ? groupColors.get(group) : undefined);
    const color =
      known ??
      palette.find((item) => !colors.includes(item)) ??
      palette.find((item) => item !== colors[index - 1] && item !== colors[index + 1])!;
    colors[index] = color;
    if (group && !groupColors.has(group)) {
      groupColors.set(group, color);
    }
  });
  return colors as RhymeColorId[];
}

/**
 * Colours the drafts from top to bottom, each after the saved multis and the drafts before it. Colours the admin picked stay. The partners are also looked for below. Possible
 * multis come last, so they never change the colours of the others.
 */
export function colorDrafts(
  drafts: DraftMulti[],
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): ColoredDraft[] {
  const coloredById = new Map<string, EditableLineRhymeTag>();
  const shownTags = [...tags];
  const ticked = drafts.filter((draft) => draft.isTicked);
  const addColored = (draft: DraftMulti, colors: RhymeColorId[]) => {
    const tag = {
      id: draft.id,
      lineId: draft.lineId,
      syllables: draft.syllables.map(({ word, start, end, sound, color }, index) => ({
        word,
        start,
        end,
        sound,
        color: color ?? colors[index]!,
      })),
    };
    coloredById.set(draft.id, tag);
    // Where two overlap, only the ticked one is there to rhyme with.
    const isShown =
      !isPossibleMulti(draft) && !ticked.some((other) => isOverlappingDraft(draft, other));
    if (draft.isTicked || isShown) {
      shownTags.push(tag);
    }
  };

  for (const draft of drafts.filter((item) => !isPossibleMulti(item))) {
    const sounds = draft.syllables.map((syllable) => syllable.sound);
    addColored(draft, colorMulti(sounds, draft.lineId, shownTags, lines).colors);
  }

  const possible = drafts.filter(isPossibleMulti);
  const groupColors = new Map(
    tags.flatMap((tag) =>
      tag.syllables.map(({ color }, index) => [toSavedGroup(tag, index), color] as const)
    )
  );
  for (const draft of possible) {
    const palette = getPalette(draft.lineId, [...tags, ...coloredById.values()], lines);
    addColored(draft, colorByGroup(draft, groupColors, palette));
  }

  const idByUid = new Map(lines.map((line) => [line.uid, line.id]));
  /** The sounds are compared again, because either one can have been corrected since. */
  const getCertainPartner = ({ id, lineId, rhymesWith, syllables }: DraftMulti) => {
    const tag =
      rhymesWith &&
      shownTags.find(
        (other) =>
          other.id !== id &&
          other.lineId === idByUid.get(rhymesWith.lineUid) &&
          other.syllables.at(-1)!.end === rhymesWith.end
      );
    const sounds = syllables.map((syllable) => syllable.sound);
    const match = tag && findRhymingMulti(sounds, lineId, [tag], lines);
    return match && match.syllableCount >= SHORTEST_DRAFT ? tag : undefined;
  };

  const getPartners = (draft: DraftMulti): EditableLineRhymeTag[] => {
    if (!isPossibleMulti(draft)) {
      const match = findRhymingMulti(
        draft.syllables.map((syllable) => syllable.sound),
        draft.lineId,
        shownTags.filter((tag) => tag.id !== draft.id),
        lines
      );
      return match ? [match.tag] : [];
    }
    const groups = new Set(draft.syllables.map((syllable) => syllable.group));
    // Two that share one syllable with a third do not rhyme with each other.
    const isPartner = (others: (string | undefined)[]) =>
      others.filter((group) => group && groups.has(group)).length >= SHORTEST_DRAFT;
    return [
      ...tags.filter((tag) => isPartner(tag.syllables.map((_, index) => toSavedGroup(tag, index)))),
      ...possible
        .filter((other) => other !== draft && isPartner(other.syllables.map(({ group }) => group)))
        .map((other) => coloredById.get(other.id)!),
    ];
  };
  return drafts.map((draft) => {
    const certain = getCertainPartner(draft);
    return {
      draft,
      tag: coloredById.get(draft.id)!,
      partners: certain ? [certain] : getPartners(draft),
      isCertain: certain !== undefined,
    };
  });
}

/** The corrected syllables, still grouped with what they rhymed with where nothing changed. */
export function keepGroups(before: DraftSyllable[], corrected: DraftSyllable[]): DraftSyllable[] {
  return corrected.map((syllable) => {
    const same = before.find(
      ({ start, end, sound }) =>
        start === syllable.start && end === syllable.end && sound === syllable.sound
    );
    return same?.group ? { ...syllable, group: same.group } : syllable;
  });
}

/** Without the drafts whose line changed under the open review, for example by a generated range. */
function keepUsable(
  drafts: DraftMulti[],
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): DraftMulti[] {
  return mergeDrafts(
    drafts.map((draft) => ({ ...draft, isCorrected: true })),
    [],
    tags,
    lines
  );
}

/**
 * Approves these drafts, ticked or not, in the colours they are shown with. The rest stays as it
 * is, because a new search would change it under the admin's hands; only what rhymed with an
 * approved multi now rhymes with the saved one.
 */
export function approveDrafts(
  drafts: DraftMulti[],
  ids: string[],
  tags: EditableLineRhymeTag[],
  lines: EditableVerseLine[]
): { approved: EditableLineRhymeTag[]; rest: DraftMulti[] } {
  const approved: ColoredDraft[] = [];
  for (const item of colorDrafts(keepUsable(drafts, tags, lines), tags, lines)) {
    const tagsSoFar = approved.map(({ tag }) => tag);
    if (
      ids.includes(item.draft.id) &&
      !hasMultiAt(tagsSoFar, item.tag.lineId, item.tag.syllables)
    ) {
      approved.push(item);
    }
  }

  const link = (draft: DraftMulti): DraftMulti => {
    const savedGroups = new Map<string, string>();
    const nearest = approved.toSorted(
      (a, b) => Math.abs(a.tag.lineId - draft.lineId) - Math.abs(b.tag.lineId - draft.lineId)
    );
    for (const { draft: other, tag } of nearest) {
      const shared = other.syllables.flatMap(({ group }, index) =>
        group && draft.syllables.some((syllable) => syllable.group === group)
          ? [[group, toSavedGroup(tag, index)] as const]
          : []
      );
      if (shared.length >= SHORTEST_DRAFT) {
        shared
          .filter(([group]) => !savedGroups.has(group))
          .forEach(([group, saved]) => savedGroups.set(group, saved));
      }
    }
    return savedGroups.size === 0
      ? draft
      : {
          ...draft,
          syllables: draft.syllables.map((syllable) => ({
            ...syllable,
            group: savedGroups.get(syllable.group ?? '') ?? syllable.group,
          })),
        };
  };
  const tagsApproved = approved.map(({ tag }) => tag);
  return {
    approved: tagsApproved,
    rest: drafts
      .filter(
        (draft) =>
          !ids.includes(draft.id) && !hasMultiAt(tagsApproved, draft.lineId, draft.syllables)
      )
      .map(link),
  };
}
