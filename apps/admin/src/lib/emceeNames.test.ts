import { describe, expect, it } from 'vitest';
import { correctEmceeNames } from './emceeNames';

describe('correctEmceeNames', () => {
  it.each([
    ['O Nax, kampiyon ba to?', 'Onaks, kampiyon ba to?'],
    ['Sabi ni Onax!', 'Sabi ni Onaks!'],
    ['Ikaw si Mot?', 'Ikaw si Mhot?'],
    ['Si Looney at si "Luni"', 'Si Loonie at si "Loonie"'],
    ['Ako si Sir Arik.', 'Ako si Sir Aric.'],
  ])('%s', (heard, corrected) => {
    expect(correctEmceeNames(heard, ['Onaks', 'Mhot', 'Loonie', 'Sir Aric'])).toBe(corrected);
  });

  it.each([
    ['a name that is already right', 'Si Onaks at si ONAKS', ['Onaks']],
    ['an ordinary word that is also a name', 'may apoy sa apollo', ['Apoy', 'Apollo']],
    ['short words that only sound like it', 'mot mot, a bra', ['Mhot', 'Abra']],
    ['words on both sides of a comma', 'Sabi niya O, Nax', ['Onaks']],
    ['an emcee who is not in the battle', 'O Nax, kampiyon', ['Mhot']],
    ['everything when there are no names', 'O Nax', []],
  ])('leaves %s', (_what, text, names) => {
    expect(correctEmceeNames(text, names)).toBe(text);
  });
});
