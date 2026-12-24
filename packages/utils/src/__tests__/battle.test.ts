import { describe, expect, it } from 'vitest';
import { BATTLE_TYPES, battleTypeLabel, battleTypeLongLabel, isBattleType } from '../index';

describe('battle formats', () => {
  it('lists every format', () => {
    expect(BATTLE_TYPES).toEqual([
      'ONE_VS_ONE',
      'ONE_VS_ONE_VS_ONE',
      'TWO_VS_TWO',
      'THREE_VS_THREE',
      'FIVE_VS_FIVE',
      'ROYAL_RUMBLE',
    ]);
  });

  it('gives short labels', () => {
    expect(BATTLE_TYPES.map(battleTypeLabel)).toEqual([
      '1v1',
      '1v1v1',
      '2v2',
      '3v3',
      '5v5',
      'Royal Rumble',
    ]);
  });

  it('gives long labels', () => {
    expect(BATTLE_TYPES.map(battleTypeLongLabel)).toEqual([
      '1 on 1',
      '1 on 1 on 1 (3-way)',
      '2 on 2',
      '3 on 3',
      '5 on 5',
      'Royal Rumble',
    ]);
  });

  it.each([null, undefined, ''])('treats a missing format (%s) as 1v1', (type) => {
    expect(battleTypeLabel(type)).toBe('1v1');
  });

  it.each([
    ['2on2', '2v2'],
    ['1v1v1', '1v1v1'],
    ['royal-rumble', 'Royal Rumble'],
    ['TAG_TEAM', 'TAG TEAM'],
  ])('labels the legacy format %s as %s', (type, expected) => {
    expect(battleTypeLabel(type)).toBe(expected);
  });

  it('recognises formats', () => {
    expect(isBattleType('ROYAL_RUMBLE')).toBe(true);
    expect(isBattleType('TAG_TEAM')).toBe(false);
    expect(isBattleType(3)).toBe(false);
  });
});
