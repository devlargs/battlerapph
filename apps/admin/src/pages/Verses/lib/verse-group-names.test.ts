import { describe, expect, it } from 'vitest';
import { hasEveryWord, nameVerseGroup } from './verse-group-names';

const group = {
  id: 'g1',
  battleId: 'btl_1',
  battleName: 'Mhot vs Onaks',
  label: '12 month bars',
  roundNumber: 3,
  speaker: 'Mhot',
};

describe('nameVerseGroup', () => {
  it('puts the battle in front of the group', () => {
    expect(nameVerseGroup(group)).toBe('Mhot vs Onaks · 12 month bars');
  });

  it('names a group without a label by its round and speaker', () => {
    expect(nameVerseGroup({ ...group, label: ' ' })).toBe('Mhot vs Onaks · Round 3 · Mhot');
  });
});

describe('hasEveryWord', () => {
  const name = nameVerseGroup(group);

  it.each(['', '12-month-bars', 'bars MHOT', '12 mon', 'onaks, bars'])('finds "%s"', (search) => {
    expect(hasEveryWord(name, search)).toBe(true);
  });

  it('needs every word', () => {
    expect(hasEveryWord(name, '12 month loonie')).toBe(false);
  });
});
