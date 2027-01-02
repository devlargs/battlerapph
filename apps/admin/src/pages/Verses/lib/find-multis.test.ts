import { JUDGING_ROUND } from '@battlerapph/utils';
import { describe, expect, it } from 'vitest';
import {
  colorDrafts,
  findMultis,
  getLineSignature,
  keepGroups,
  mergeDrafts,
  tickAll,
  updateDraft,
  type DraftMulti,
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
    getLeftOut,
  }: Partial<Parameters<typeof findMultis>[0]> = {}
) => findMultis({ lines, tags, book, canDraft, getLeftOut });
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

const isPossible = (draft: DraftMulti) => draft.syllables.some(({ group }) => group);

describe('certain rhymes', () => {
  const describeAll = (...texts: string[]) => {
    const lines = toLines(...texts);
    return colorDrafts(find(lines), [], lines).map(
      ({ draft, isCertain, partners }) =>
        `${draft.lineId} ${toHyphenPhrase(draft.syllables)} ${isCertain ? 'rhymes' : 'may'} ${partners.map((tag) => tag.lineId).join()}`
    );
  };

  it('are line endings that share consonants too', () => {
    expect(describeAll(KEELAN, KUNTIAN)).toEqual([
      '1 daw-tong-Kee-lan rhymes 2',
      '2 pa-kun-ti-an rhymes 1',
    ]);
    expect(describeAll('siya yung nakatakas', 'umiwas siya sa talas')).toEqual([
      expect.stringMatching(/^1 .*-ta-kas rhymes 2$/),
      expect.stringMatching(/^2 .*-ta-las rhymes 1$/),
    ]);
  });

  it('are not those with the same vowels only, a repeated last word, or inside a line', () => {
    const isNever = (...texts: string[]) => {
      const all = describeAll(...texts);
      expect(all).not.toHaveLength(0);
      expect(all.filter((text) => text.includes('rhymes'))).toEqual([]);
    };
    isNever('ito ay masaya', 'doon nagpataba');
    isNever('ang mga nakatakas', 'sila pa ang nakatakas');
    isNever(`${KEELAN}, sige`, `${KUNTIAN}, bro`);
  });

  it('name the line they are certain of, not a longer match of vowels', () => {
    const all = describeAll('yung pagtakas', 'umiwas sa talas', 'hindi na sa bahay');
    expect(all.find((text) => text.startsWith('2'))).toMatch(/rhymes 1$/);
  });

  it('are no longer certain once the sounds are corrected away', () => {
    const lines = toLines(KEELAN, KUNTIAN);
    const [first, second] = find(lines);
    const syllables = second.syllables.map((syllable) => ({ ...syllable, sound: 'O' }));
    const changed = updateDraft([first, second], second.id, { syllables });
    expect(colorDrafts(changed, [], lines).map(({ isCertain }) => isCertain)).toEqual([
      false,
      false,
    ]);
  });

  it('can be with a saved multi', () => {
    const lines = toLines(KEELAN, KUNTIAN);
    const tags = [toTag(lines[0], 'daw-tong-Kee-lan', 'AOIA')];
    const [colored] = colorDrafts(find(lines, { tags }), tags, lines);
    expect(colored).toMatchObject({ isCertain: true, partners: tags });
  });

  it('change the tick when a new search changes the certainty', () => {
    const lines = toLines(KEELAN, KUNTIAN);
    const [first] = find(lines);
    const before = { ...first, rhymesWith: undefined, isTicked: false };
    expect(mergeDrafts([before], [first], [], lines)[0].isTicked).toBe(true);
    expect(mergeDrafts([{ ...first, isTicked: false }], [first], [], lines)[0].isTicked).toBe(
      false
    );
  });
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

describe('multis anywhere in a line', () => {
  const phrases = (...args: Parameters<typeof find>) => found(...args).map(([, text]) => text);

  it('finds every multi of one line', () => {
    const line =
      'O forget the doobie, ifliflex mabuti, until best pa huli, hanggang tugmaan ay umabot maging threat sa Loonie.';
    expect(phrases(toLines(line))).toEqual([
      expect.stringMatching(/lex-ma-bu-ti$/),
      expect.stringMatching(/best-pa-hu-li$/),
      expect.stringMatching(/threat-sa-Loo-nie$/),
    ]);
  });

  it('matches the middle of a line with the end of the next', () => {
    expect(found(toLines('undefeated daw tong Keelan, sabi ko', KUNTIAN))).toEqual([
      [1, 'daw-tong-Kee-lan'],
      [2, 'pa-kun-ti-an'],
    ]);
  });

  it('matches long starts without punctuation', () => {
    expect(found(toLines('pakuntian na lang yung mic', 'daw tong Keelan ka sumulat'))).toEqual([
      [1, 'pa-kun-ti-an-na'],
      [2, 'daw-tong-Kee-lan-ka'],
    ]);
  });

  it('needs five syllables and all three sounds inside a phrase', () => {
    expect(found(toLines('sa pakuntian yung', 'daw tong Keelan sana mo'))).toEqual([]);
    expect(found(toLines('mga bata na lang yung', 'sa tatay ng bata mo sana'))).toEqual([]);
  });

  it('does not take the hyphen in a word for the end of a phrase', () => {
    expect(found(toLines('sabay nag-overdrive', 'kalabaw mo'))).toEqual([]);
  });

  it('skips words repeated in the line', () => {
    expect(found(toLines('speaking of Abra, speaking of Abra'))).toEqual([]);
  });

  it('never ends in the middle of a word, nor overlaps itself', () => {
    const text = 'na na na na na na, na na na';
    const drafts = find(toLines('pakuntiang daw tong Keelan', KUNTIAN, text));
    for (const draft of drafts) {
      const line = ['pakuntiang daw tong Keelan', KUNTIAN, text][draft.lineId - 1];
      expect(line.slice(draft.syllables.at(-1)!.end)).not.toMatch(/^[a-z]/i);
    }
    const spans = drafts.filter((draft) => draft.lineId === 3).flatMap((draft) => draft.syllables);
    expect(new Set(spans.map((span) => span.start)).size).toBe(spans.length);
  });

  it('keeps away from saved and left-out parts but still rhymes with them', () => {
    const lines = toLines('undefeated daw tong Keelan sabi ko', KUNTIAN);
    const saved = toTag(lines[0], 'daw-tong-Kee-lan', 'AOIA');
    expect(found(lines, { tags: [saved] })).toEqual([[2, 'pa-kun-ti-an']]);

    const inLine = toLines('ifliflex mabuti, until best pa huli');
    const [first, second] = find(inLine);
    expect(phrases(inLine, { getLeftOut: () => first.syllables })).toEqual([
      toHyphenPhrase(second.syllables),
    ]);
  });
});

describe('possible multis before a rhyming end', () => {
  const PALUPI = 'Palupitan na ng bara';
  const PABORI = 'Kahit paborito ka ng masa,';
  const KAGAYA = 'tanga di na to kagaya';
  const findPossible = (...args: Parameters<typeof find>) => find(...args).filter(isPossible);
  const possible = (...args: Parameters<typeof find>) =>
    findPossible(...args).map((draft) => [draft.lineId, toHyphenPhrase(draft.syllables)]);

  it('finds them inside words, unticked, and leaves the endings as they were', () => {
    const lines = toLines(PALUPI, PABORI);
    expect(possible(lines)).toEqual([
      [1, 'Pa-lu-pi'],
      [2, 'pa-bo-ri'],
    ]);
    expect(find(lines).some((draft) => draft.isTicked)).toBe(false);
    const endings = find(lines).filter((draft) => !isPossible(draft));
    expect(endings.map((draft) => toHyphenPhrase(draft.syllables))).toEqual([
      'na-ng-ba-ra',
      'ka-ng-ma-sa',
    ]);
  });

  it('joins those that share a syllable and colours each part like its partner', () => {
    const lines = toLines(PALUPI, PABORI, KAGAYA);
    expect(possible(lines)).toEqual([
      [1, 'Pa-lu-pi'],
      [2, 'Ka-hit-pa-bo-ri'],
      [3, 'nga-di-na-to'],
    ]);
    const colored = colorDrafts(find(lines), [], lines).filter(({ draft }) => isPossible(draft));
    const [palupi, pabori, ngadina] = colored.map(({ tag }) =>
      tag.syllables.map(({ color }) => color)
    );
    expect(pabori.slice(2)).toEqual(palupi);
    expect(pabori.slice(0, 4)).toEqual(ngadina);
    expect(new Set(pabori).size).toBe(5);
    expect(colored.map(({ partners }) => partners.map(({ lineId }) => lineId))).toEqual([
      [2],
      [1, 3],
      [2],
    ]);
  });

  it('needs a rhyming end, neighbouring lines and about the same place', () => {
    expect(possible(toLines('Palupitan na ng bago', PABORI))).toEqual([]);
    expect(possible(toLines(PALUPI, 'hindi', PABORI))).toEqual([]);
    expect(possible(toLines(PALUPI, { text: PABORI, speaker: 'Bravo' }))).toEqual([]);
    expect(possible(toLines(PALUPI, 'o eh o paborito ka ng masa'))).toEqual([]);
  });

  it('skips one distinct sound and the same words', () => {
    expect(possible(toLines('mga bata o sa masa', 'sa bara eh ka gaya'))).toEqual([]);
    expect(possible(toLines('pabori ang mga bara', 'pabori eh ka ng masa'))).toEqual([]);
  });

  it('takes the colours of the part of a saved multi it rhymes with', () => {
    const lines = toLines(PABORI, KAGAYA);
    const saved = toTag(lines[0], 'Ka-hit-pa-bo-ri', 'AIAOI');
    const options = { tags: [saved] };
    expect(possible(lines, options)).toEqual([[2, 'nga-di-na-to']]);
    const [item] = colorDrafts(findPossible(lines, options), [saved], lines);
    expect(item.tag.syllables.map(({ color }) => color)).toEqual(
      saved.syllables.slice(0, 4).map(({ color }) => color)
    );
    expect(item.partners).toEqual([saved]);
  });

  it('only drafts the lines it may', () => {
    const lines = toLines(PALUPI, PABORI);
    expect(possible(lines, { canDraft: (line) => line.id === 2 })).toEqual([[2, 'pa-bo-ri']]);
    const leftOut = resolveSyllableSpans(PALUPI, ['Pa', 'lu', 'pi'])!;
    expect(possible(lines, { getLeftOut: (line) => (line.id === 1 ? leftOut : []) })).toEqual([
      [2, 'pa-bo-ri'],
    ]);
  });

  it('keeps the colours of a shortened one', () => {
    const lines = toLines(PABORI, KAGAYA);
    const drafts = find(lines);
    const ngadina = drafts.find((draft) => draft.lineId === 2 && isPossible(draft))!;
    const colorsOf = (list: typeof drafts) =>
      colorDrafts(list, [], lines)
        .find((item) => item.draft.id === ngadina.id)!
        .tag.syllables.map(({ color }) => color);
    const syllables = keepGroups(
      ngadina.syllables,
      ngadina.syllables
        .slice(0, 3)
        .map(({ word, start, end, sound }) => ({ word, start, end, sound }))
    );
    expect(colorsOf(updateDraft(drafts, ngadina.id, { syllables, isCorrected: true }))).toEqual(
      colorsOf(drafts).slice(0, 3)
    );
  });
});

describe('updateDraft', () => {
  it('unticks only the drafts that the changed one overlaps', () => {
    const [first, second, other] = find(
      toLines('ifliflex mabuti, until best pa huli', 'threat sa Loonie')
    ).map((draft) => ({ ...draft, isTicked: true }));
    const wide = { syllables: [...first.syllables, ...second.syllables] };
    expect(
      updateDraft([first, second, other], second.id, wide).map((draft) => draft.isTicked)
    ).toEqual([false, true, true]);
    expect(
      updateDraft([first, second, other], second.id, { ...wide, isTicked: false })[0].isTicked
    ).toBe(true);
  });
});

describe('tickAll', () => {
  it('keeps the ticked one of two that overlap', () => {
    const [first, second] = find(toLines('ifliflex mabuti, until best pa huli'));
    const wide = {
      ...second,
      syllables: [...first.syllables, ...second.syllables],
      isTicked: true,
    };
    const ticks = (drafts: DraftMulti[]) => drafts.map((draft) => draft.isTicked);
    expect(ticks(tickAll([first, wide], true))).toEqual([false, true]);
    expect(ticks(tickAll([first, second], true))).toEqual([true, true]);
    expect(ticks(tickAll([first, wide], false))).toEqual([false, false]);
  });
});

describe('drafts next to saved multis', () => {
  const lines = toLines(KEELAN, KUNTIAN);
  const saved = toTag(lines[0], 'daw-tong-Kee-lan', 'AOIA');

  it('drafts only the other line, in the saved colours', () => {
    const drafts = find(lines, { tags: [saved] });
    expect(drafts.map((draft) => draft.lineId)).toEqual([2]);
    const [{ tag, partners }] = colorDrafts(drafts, [saved], lines);
    expect(tag.syllables.map(({ color }) => color)).toEqual(
      saved.syllables.map(({ color }) => color)
    );
    expect(partners).toEqual([saved]);
  });

  it('gives drafts that rhyme the same colours, and an unticked partner is still named', () => {
    const drafts = find(lines);
    const [first, second] = colorDrafts(drafts, [], lines);
    expect(second.tag.syllables.map(({ color }) => color)).toEqual(
      first.tag.syllables.map(({ color }) => color)
    );
    expect(first.partners[0].lineId).toBe(2);

    const [unticked, alone] = drafts;
    const [, left] = colorDrafts([{ ...unticked, isTicked: false }, alone], [], lines);
    expect(left.partners).toEqual([expect.objectContaining({ id: unticked.id })]);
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

  it('keeps the other drafts of a line with a correction', () => {
    const line = toLines('ifliflex mabuti, until best pa huli');
    const [first, second] = find(line);
    const corrected = { ...first, isCorrected: true, syllables: first.syllables.slice(1) };
    const merged = mergeDrafts([corrected, { ...second, isTicked: false }], find(line), [], line);
    expect(merged).toEqual([corrected, { ...second, isTicked: false }]);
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
