import { describe, expect, it } from 'vitest';
import {
  createEmceeFinder,
  createEmceeMatcher,
  draftIssues,
  draftName,
  parseLineup,
  playlistBattles,
  PROMO,
  repeatedNameKeys,
  toSaveVariables,
  unknownNames,
  type DraftBattle,
} from './lineup';

const directory = [
  { id: 'e1', alias: 'John Delo', otherAliases: [] },
  { id: 'e2', alias: 'SirDeo', otherAliases: ['Sir D'] },
  { id: 'e3', alias: 'J-King', otherAliases: [] },
  { id: 'e4', alias: 'Loonie', otherAliases: [] },
  { id: 'e5', alias: 'Josh G', otherAliases: [] },
  { id: 'e6', alias: 'joshG', otherAliases: [] },
];
const find = createEmceeFinder(directory);

const draft = (line: string, changes: Partial<DraftBattle> = {}): DraftBattle => ({
  ...parseLineup(line).battles[0],
  key: line,
  winner: '0',
  name: null,
  youtubeUrl: '',
  isMainEvent: false,
  ...changes,
});

describe('parseLineup', () => {
  it('reads one battle per line and gives back the lines that are not battles', () => {
    const { battles, rest } = parseLineup(
      'Day One\n1. PLAZMA VS NASHA\n\nA / B vs. C & D\r\nA vs B vs C\nA vs B vs C vs D vs E\nA / B vs C'
    );
    expect(battles.map((battle) => battle.type)).toEqual([
      'ONE_VS_ONE',
      'TWO_VS_TWO',
      'ONE_VS_ONE_VS_ONE',
      'ROYAL_RUMBLE',
    ]);
    expect(battles[0].slots.map((slot) => slot.typed)).toEqual(['PLAZMA', 'NASHA']);
    expect(battles[1].slots.map((slot) => slot.typed)).toEqual(['A', 'B', 'C', 'D']);
    expect(rest).toEqual(['Day One', 'A / B vs C']);
  });
});

describe('playlistBattles', () => {
  const video = (id: string, title: string) => ({ id: id.padEnd(11, '0'), title });
  const linkOf = (id: string) => `https://www.youtube.com/watch?v=${id.padEnd(11, '0')}`;

  it('reads the battles in order, each with its link', () => {
    const { battles, leftOut } = playlistBattles(
      [
        video('a', 'Motus Battle - Nad vs Maharlika'),
        video('b', 'Motus Battle - Artnonymous VS Mvrk Cvlizto'),
        video('c', 'FlipTop - Loonie/Abra vs Shehyee/Smugglaz | Dos Por Dos'),
      ],
      new Set(),
      []
    );
    expect(battles.map(({ type }) => type)).toEqual(['ONE_VS_ONE', 'ONE_VS_ONE', 'TWO_VS_TWO']);
    expect(battles[1].slots.map(({ typed }) => typed)).toEqual(['Artnonymous', 'Mvrk Cvlizto']);
    expect(battles.map(({ youtubeUrl }) => youtubeUrl)).toEqual(['a', 'b', 'c'].map(linkOf));
    expect(leftOut).toEqual([]);
  });

  it('leaves out videos that are not battles, on the site or listed, and says why', () => {
    const { battles, leftOut } = playlistBattles(
      [
        video('a', 'Motus Battle - Trailer'),
        video('b', 'A vs B'),
        video('c', 'C vs D'),
        video('d', 'E vs F'),
        video('d', 'E vs F'),
      ],
      new Set([video('b', '').id]),
      [{ youtubeUrl: linkOf('c') }]
    );
    expect(battles).toHaveLength(1);
    expect(leftOut.map(({ reason }) => reason)).toEqual([
      'not a battle',
      'already on the site',
      'already in the list',
      'already in the list',
    ]);
  });

  it('keeps the name of a battle whose sides fit no format', () => {
    const { battles } = playlistBattles([video('a', 'FlipTop - A/B vs C')], new Set(), []);
    expect(battles[0]).toMatchObject({ type: 'ONE_VS_ONE', name: 'A/B vs C' });
    expect(battles[0].slots.map(({ typed }) => typed)).toEqual(['', '']);
  });
});

describe('createEmceeMatcher', () => {
  it('tells an unknown name from one that fits several emcees', () => {
    const match = createEmceeMatcher(directory);
    expect(match({ emceeId: null, typed: 'Nobody' })).toEqual([]);
    expect(match({ emceeId: null, typed: 'JOSHG' }).map(({ id }) => id)).toEqual(['e5', 'e6']);
  });
});

describe('createEmceeFinder', () => {
  const idOf = (typed: string) => find({ emceeId: null, typed })?.id;

  it('ignores case, spaces and punctuation, then tries other aliases', () => {
    expect(idOf('JOHNDELO')).toBe('e1');
    expect(idOf('jking')).toBe('e3');
    expect(idOf('sir d')).toBe('e2');
    expect(idOf('Nobody')).toBeUndefined();
    expect(idOf('')).toBeUndefined();
  });

  it('does not guess between two emcees, but takes an exact alias', () => {
    expect(idOf('JOSHG')).toBeUndefined();
    expect(idOf('Josh G')).toBe('e5');
  });
});

describe('unknownNames', () => {
  const match = createEmceeMatcher(directory);

  it('lists each unknown name once, in list order, without names that fit several', () => {
    const drafts = [
      draft('New One vs Loonie'),
      draft('NEWTWO vs newone'),
      draft('JOSHG vs New Two'),
    ];
    expect(unknownNames(drafts, match)).toEqual(['New One', 'NEWTWO']);
  });

  it('skips picked spots', () => {
    const picked = draft('Nobody vs Loonie');
    picked.slots[0] = { emceeId: 'e1', typed: 'Nobody' };
    expect(unknownNames([picked], match)).toEqual([]);
  });
});

describe('drafts', () => {
  it('names the battle after the matched emcees until the name is edited', () => {
    expect(draftName(draft('JOHNDELO vs SIRDEO'), find)).toBe('John Delo vs SirDeo');
    expect(draftName(draft('JOHNDELO/JKING vs SIRDEO/LOONIE'), find)).toBe(
      'John Delo/J-King vs SirDeo/Loonie'
    );
    expect(draftName(draft('JOHNDELO vs SIRDEO', { name: 'Rematch' }), find)).toBe('Rematch');
  });

  it('reports what is missing', () => {
    expect(draftIssues(draft('John Delo vs SirDeo'), find)).toEqual({});
    expect(
      Object.keys(
        draftIssues(draft('John Delo vs Nobody', { winner: null, youtubeUrl: 'nope' }), find)
      )
    ).toEqual(['emcees', 'winner', 'youtubeUrl']);
    expect(draftIssues(draft('SirDeo vs Sir D'), find).emcees).toMatch(/twice/);
  });

  it('finds repeated names whatever their case', () => {
    const drafts = [
      draft('John Delo vs SirDeo'),
      draft('Loonie vs J-King', { name: 'john delo VS sirdeo ' }),
    ];
    expect([...repeatedNameKeys(drafts, find)]).toEqual(['Loonie vs J-King']);
  });

  it('saves the winning side of a team battle, with no video yet', () => {
    const saved = toSaveVariables(
      draft('John Delo/J-King vs SirDeo/Loonie', { winner: '1' }),
      'evt_1',
      find
    );
    expect(saved.emceeIds).toEqual(['e1', 'e3', 'e2', 'e4']);
    expect(saved.winnerIds).toEqual(['e2', 'e4']);
    expect(saved.input).toMatchObject({
      type: 'TWO_VS_TWO',
      eventId: 'evt_1',
      promo: false,
      noVideoYet: true,
      youtubeVideoUrls: [],
    });
  });

  it('saves a promo battle without winners, and a short link in full', () => {
    const saved = toSaveVariables(
      draft('John Delo vs SirDeo', {
        winner: PROMO,
        youtubeUrl: 'https://youtu.be/LNA4QzZzrEM',
      }),
      'evt_1',
      find
    );
    expect(saved.winnerIds).toEqual([]);
    expect(saved.input).toMatchObject({
      promo: true,
      noVideoYet: false,
      youtubeVideoUrls: ['https://www.youtube.com/watch?v=LNA4QzZzrEM'],
    });
  });
});
