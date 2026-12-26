import { describe, expect, it } from 'vitest';
import {
  buildSaveBattleVersesArgs,
  normalizeReferences,
  normalizeRhymeTags,
  normalizeVerseGroups,
  normalizeVerseLines,
  VerseValidationError,
  type VerseLineInput,
} from './verse-normalization';

const lines: VerseLineInput[] = [
  { id: 1, uid: 'vln_a', timestamp: 1, roundNumber: 1, speaker: ' Loonie ', text: ' Unang linya ' },
  { id: 2, timestamp: 2, roundNumber: 1, speaker: 'Loonie', text: 'Pangalawang bara' },
  { id: 3, timestamp: 3, speaker: 'Abra', text: 'Sagot' },
];

const normalizedLines = () => normalizeVerseLines(lines, [{ id: 2, uid: 'vln_existing' }]);

const context = () => {
  const verses = normalizedLines();
  return {
    lineIds: new Set(verses.map((line) => line.id)),
    lineUidById: new Map(verses.map((line) => [line.id, line.uid] as const)),
    lineTextById: new Map(verses.map((line) => [line.id, line.text] as const)),
  };
};

describe('normalizeVerseLines', () => {
  it('trims, keeps given uids, reuses stored uids and mints new ones', () => {
    const result = normalizedLines();
    expect(result[0]).toEqual({
      id: 1,
      uid: 'vln_a',
      timestamp: 1,
      roundNumber: 1,
      speaker: 'Loonie',
      text: 'Unang linya',
    });
    expect(result[1].uid).toBe('vln_existing');
    expect(result[2].uid).toMatch(/^vln_[0-9a-f-]{36}$/);
    expect(result[2].roundNumber).toBeNull();
  });

  it('keeps a hidden line and stores no flag on a shown one', () => {
    const [hidden, shown] = normalizeVerseLines([
      { ...lines[0], hidden: true },
      { ...lines[1], hidden: false },
    ]);
    expect(hidden).toMatchObject({ uid: 'vln_a', text: 'Unang linya', hidden: true });
    expect(shown).not.toHaveProperty('hidden');
  });

  it('rejects duplicate ids and blank lines', () => {
    expect(() => normalizeVerseLines([lines[0], lines[0]])).toThrow(
      'Verse line IDs must be unique'
    );
    expect(() => normalizeVerseLines([{ ...lines[0], text: '  ' }])).toThrow(
      'Each verse line requires speaker and text'
    );
  });
});

describe('normalizeVerseGroups', () => {
  it('fills line uids and trims labels and techniques', () => {
    const { lineIds, lineUidById } = context();
    const [group] = normalizeVerseGroups(
      [
        {
          id: ' vgr_1 ',
          roundNumber: 1,
          speaker: 'Loonie',
          startLineId: 1,
          endLineId: 2,
          label: '  ',
          techniques: [' multis ', ''],
        },
      ],
      lineIds,
      lineUidById
    );
    expect(group).toMatchObject({
      id: 'vgr_1',
      startLineUid: 'vln_a',
      endLineUid: 'vln_existing',
      label: undefined,
      techniques: ['multis'],
    });
  });

  it('rejects bad ranges and missing lines', () => {
    const { lineIds, lineUidById } = context();
    const group = { id: 'g', roundNumber: 1, speaker: 'x', startLineId: 2, endLineId: 1 };
    expect(() => normalizeVerseGroups([group], lineIds, lineUidById)).toThrow(
      'startLineId greater than endLineId'
    );
    expect(() =>
      normalizeVerseGroups([{ ...group, startLineId: 3, endLineId: 4 }], lineIds, lineUidById)
    ).toThrow('references missing line id 4');
  });
});

describe('normalizeRhymeTags', () => {
  it('lower-cases colours and checks the span against the line text', () => {
    const { lineIds, lineTextById } = context();
    const [tag] = normalizeRhymeTags(
      [{ id: 't1', lineId: 1, syllables: [{ word: 'unang', color: 'RED', start: 0, end: 5 }] }],
      lineIds,
      lineTextById
    );
    expect(tag.syllables[0]).toEqual({ word: 'unang', color: 'red', start: 0, end: 5 });

    expect(() =>
      normalizeRhymeTags(
        [{ id: 't1', lineId: 1, syllables: [{ word: 'linya', color: 'red', start: 0, end: 5 }] }],
        lineIds,
        lineTextById
      )
    ).toThrow('does not match line text');
    expect(() =>
      normalizeRhymeTags(
        [{ id: 't1', lineId: 1, syllables: [{ word: 'unang', color: 'teal', start: 0, end: 5 }] }],
        lineIds,
        lineTextById
      )
    ).toThrow('invalid color');
  });

  it('keeps a sound when there is one and refuses anything but a vowel', () => {
    const { lineIds, lineTextById } = context();
    const normalize = (sound?: string) =>
      normalizeRhymeTags(
        [
          {
            id: 't1',
            lineId: 1,
            syllables: [{ word: 'unang', color: 'red', start: 0, end: 5, sound }],
          },
        ],
        lineIds,
        lineTextById
      )[0]!.syllables[0]!;

    expect(normalize('u').sound).toBe('U');
    expect(normalize()).not.toHaveProperty('sound');
    expect(() => normalize('X')).toThrow('invalid sound');
  });
});

describe('normalizeReferences', () => {
  const base = () => ({
    sourceBattleId: 'btl_1',
    ...context(),
    localVerseGroupIds: new Set(['vgr_local']),
    knownTargetVerseGroupIds: new Set(['vgr_local', 'vgr_other']),
  });

  it('resolves same-battle line targets to uids and drops the target battle', () => {
    const [reference] = normalizeReferences(
      [
        {
          id: 'r1',
          scope: 'LINE',
          kind: 'LINE_REFERENCE',
          lineId: 3,
          targetLineId: 1,
          targetBattleId: 'btl_1',
        },
      ],
      base()
    );
    expect(reference).toMatchObject({
      scope: 'line',
      kind: 'line-reference',
      lineUid: expect.stringMatching(/^vln_/),
      targetLineUid: 'vln_a',
      targetBattleId: 'btl_1',
    });
  });

  it('needs a target line uid across battles', () => {
    expect(() =>
      normalizeReferences(
        [{ id: 'r', scope: 'line', kind: 'line-parody', lineId: 1, targetBattleId: 'btl_2' }],
        base()
      )
    ).toThrow('requires targetLineUid');
  });

  it('checks highlight spans, verse group targets and externals', () => {
    expect(() =>
      normalizeReferences(
        [
          {
            id: 'r',
            scope: 'highlight',
            kind: 'highlight-emcee',
            lineId: 1,
            start: 0,
            end: 99,
            targetEmceeId: 'emc_1',
          },
        ],
        base()
      )
    ).toThrow('invalid highlight span');
    expect(() =>
      normalizeReferences(
        [
          {
            id: 'r',
            scope: 'line',
            kind: 'line-verse-group',
            lineId: 1,
            targetVerseGroupId: 'vgr_gone',
          },
        ],
        base()
      )
    ).toThrow('requires a valid targetVerseGroupId');
    expect(() =>
      normalizeReferences([{ id: 'r', scope: 'line', kind: 'external', lineId: 1 }], base())
    ).toThrow(VerseValidationError);
  });
});

describe('buildSaveBattleVersesArgs', () => {
  it('maps undefined to "leave alone" and empty lists to "clear"', () => {
    const args = buildSaveBattleVersesArgs(
      'btl_1',
      {
        verses: lines,
        verseGroups: [],
        rhymeTags: undefined,
        references: null,
        expectedRevision: 4,
      },
      [],
      new Set()
    );
    expect(args.p_battle_id).toBe('btl_1');
    expect(args.p_verses).toHaveLength(3);
    expect(args.p_verse_groups).toEqual([]);
    expect(args.p_rhyme_tags).toBeNull();
    expect(args.p_references).toEqual([]);
    expect(args.p_expected_revision).toBe(4);
  });

  it('lets a reference target a verse group saved in the same call', () => {
    const args = buildSaveBattleVersesArgs(
      'btl_1',
      {
        verses: lines,
        expectedRevision: 0,
        verseGroups: [
          { id: 'vgr_new', roundNumber: 1, speaker: 'Loonie', startLineId: 1, endLineId: 2 },
        ],
        references: [
          {
            id: 'r',
            scope: 'verse-group',
            kind: 'verse-group-parody',
            verseGroupId: 'vgr_new',
            targetVerseGroupId: 'vgr_new',
          },
        ],
      },
      [],
      new Set()
    );
    expect(args.p_references).toHaveLength(1);
  });
});
