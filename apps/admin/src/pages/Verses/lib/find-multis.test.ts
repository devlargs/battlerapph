import { JUDGING_ROUND } from '@battlerapph/utils';
import { describe, expect, it } from 'vitest';
import {
  colorDrafts,
  findMultis,
  getLineSignature,
  mergeDrafts,
} from '@/pages/Verses/lib/find-multis';
import { createSoundBook, EMPTY_SOUND_BOOK, toHyphenPhrase } from '@/pages/Verses/lib/multis';
import {
  resolveSyllableSpans,
  RHYME_COLORS,
  type EditableLineRhymeTag,
} from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const KEELAN = 'undefeated daw tong Keelan';
const KUNTIAN = 'yabang, pa kuntian';

const toLines = (
  ...items: (string | (Partial<EditableVerseLine> & { text: string }))[]
): EditableVerseLine[] =>
  items.map((item, index) => ({
    id: index + 1,
    uid: `u${index + 1}`,
    timestamp: index,
    speaker: 'Alpha',
    roundNumber: 1,
    ...(typeof item === 'string' ? { text: item } : item),
  }));

const find = (
  lines: EditableVerseLine[],
  {
    tags = [],
    book = EMPTY_SOUND_BOOK,
    canDraft = () => true,
  }: Partial<Parameters<typeof findMultis>[0]> = {}
) => findMultis({ lines, tags, book, canDraft });
const found = (...args: Parameters<typeof find>) =>
  find(...args).map((draft) => [draft.lineId, toHyphenPhrase(draft.syllables)]);

const toTag = (line: EditableVerseLine, phrase: string, sounds: string): EditableLineRhymeTag => ({
  id: `tag-${line.id}`,
  lineId: line.id,
  syllables: resolveSyllableSpans(line.text, phrase.split('-'))!.map((span, index) => ({
    ...span,
    color: RHYME_COLORS[RHYME_COLORS.length - 1 - index].id,
    sound: sounds[index],
  })),
});

describe('findMultis', () => {
  it('drafts both endings of two lines that rhyme, ticked', () => {
    const drafts = find(toLines(KEELAN, KUNTIAN));
    expect(drafts.map((draft) => toHyphenPhrase(draft.syllables))).toEqual([
      'daw-tong-Kee-lan',
      'pa-kun-ti-an',
    ]);
    expect(drafts.every((draft) => draft.isTicked)).toBe(true);
  });

  it('matches every other line but not lines further apart', () => {
    expect(found(toLines(KEELAN, 'hindi ko', KUNTIAN)).map(([id]) => id)).toEqual([1, 3]);
    expect(found(toLines(KEELAN, 'hindi ko', 'ang ulo', KUNTIAN))).toEqual([]);
  });

  it('needs three syllables', () => {
    expect(found(toLines('ako bata', 'isa na'))).toEqual([]);
  });

  it('keeps to one speaker, one round, shown lines and no judging', () => {
    expect(found(toLines(KEELAN, { text: KUNTIAN, speaker: 'Bravo' }))).toEqual([]);
    expect(found(toLines(KEELAN, { text: KUNTIAN, roundNumber: 2 }))).toEqual([]);
    expect(found(toLines(KEELAN, { text: KUNTIAN, hidden: true }))).toEqual([]);
    expect(
      found(
        toLines(
          { text: KEELAN, roundNumber: JUDGING_ROUND },
          { text: KUNTIAN, roundNumber: JUDGING_ROUND }
        )
      )
    ).toEqual([]);
  });

  it('counts only shown lines for the distance', () => {
    const hidden = { text: 'Music', hidden: true };
    expect(found(toLines(KEELAN, hidden, hidden, KUNTIAN)).map(([id]) => id)).toEqual([1, 4]);
  });

  it('skips repeated words unless the match goes beyond them', () => {
    expect(found(toLines('gold daw tong Keelan', 'silver, daw tong Keelan'))).toEqual([]);
    expect(found(toLines('sa pakuntian', 'na pakuntian')).map(([id]) => id)).toEqual([1, 2]);
  });

  it('ends a match at an unknown sound', () => {
    expect(found(toLines('bata 15 na ako', 'bata 15 sa amo')).map(([, text]) => text)).toEqual([
      'na-a-ko',
      'sa-a-mo',
    ]);
  });

  it('only drafts pairs it is allowed to', () => {
    const lines = toLines(KEELAN, KUNTIAN);
    expect(found(lines, { canDraft: (line) => line.uid === 'u2' })).toEqual([[2, 'pa-kun-ti-an']]);
  });

  it('reads words as their entries say', () => {
    const book = createSoundBook([
      { phrase: 'chaos', syllables: ['cha', 'os'], sounds: ['E', 'O'] },
      { phrase: 'blades', syllables: ['blades'], sounds: ['E'] },
    ]);
    const lines = toLines('ang Blades of Chaos', 'sige bro gino');
    expect(found(lines)).toEqual([]);
    expect(found(lines, { book })[0]).toEqual([1, 'Blades-of-Cha-os']);
  });
});

describe('drafts next to saved multis', () => {
  const lines = toLines(KEELAN, KUNTIAN);
  const saved = toTag(lines[0], 'daw-tong-Kee-lan', 'AOIA');

  it('drafts only the other line, in the saved colours', () => {
    const drafts = find(lines, { tags: [saved] });
    expect(drafts.map((draft) => draft.lineId)).toEqual([2]);
    const [{ tag, match }] = colorDrafts(drafts, [saved], lines);
    expect(tag.syllables.map(({ color }) => color)).toEqual(
      saved.syllables.map(({ color }) => color)
    );
    expect(match?.tag).toBe(saved);
  });

  it('gives drafts that rhyme the same colours, and an unticked partner does not count', () => {
    const drafts = find(lines);
    const [first, second] = colorDrafts(drafts, [], lines);
    expect(second.tag.syllables.map(({ color }) => color)).toEqual(
      first.tag.syllables.map(({ color }) => color)
    );
    expect(first.match?.tag.lineId).toBe(2);

    const [unticked, alone] = drafts;
    const [, left] = colorDrafts([{ ...unticked, isTicked: false }, alone], [], lines);
    expect(left.match).toBeNull();
    expect(left.draft.isTicked).toBe(true);
  });
});

describe('mergeDrafts', () => {
  const lines = toLines(KEELAN, KUNTIAN);

  it('keeps what the admin unticked or corrected', () => {
    const [first, second] = find(lines);
    const corrected = { ...second, isCorrected: true, syllables: second.syllables.slice(1) };
    const merged = mergeDrafts([{ ...first, isTicked: false }, corrected], find(lines), [], lines);
    expect(merged).toEqual([expect.objectContaining({ id: first.id, isTicked: false }), corrected]);
  });

  it('follows a line that got another number', () => {
    const corrected = find(lines).map((draft) => ({ ...draft, isCorrected: true }));
    const moved = lines.map((line) => ({ ...line, id: line.id + 5 }));
    expect(mergeDrafts(corrected, [], [], moved).map((draft) => draft.lineId)).toEqual([6, 7]);
  });

  it('drops a correction whose words are gone or that got a multi', () => {
    const corrected = find(lines).map((draft) => ({ ...draft, isCorrected: true }));
    const edited = [{ ...lines[0], text: 'iba na' }, lines[1]];
    expect(mergeDrafts(corrected, [], [], edited)).toHaveLength(1);
    const tag = toTag(lines[1], 'pa-kun-ti-an', 'AUIA');
    expect(mergeDrafts(corrected, [], [tag], edited)).toEqual([]);
  });
});

describe('getLineSignature', () => {
  it('changes with the text, speaker or round only', () => {
    const [line] = toLines(KEELAN);
    const signature = getLineSignature(line);
    expect(getLineSignature({ ...line, id: 9, timestamp: 9 })).toBe(signature);
    expect(getLineSignature({ ...line, text: 'iba' })).not.toBe(signature);
    expect(getLineSignature({ ...line, speaker: 'Bravo' })).not.toBe(signature);
    expect(getLineSignature({ ...line, roundNumber: 2 })).not.toBe(signature);
  });
});
