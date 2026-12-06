import { afterEach, describe, expect, it, vi } from 'vitest';
import { randomPage, shuffle } from '../index';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('shuffle', () => {
  it('returns a new list with the same items and leaves the input alone', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).not.toBe(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('uses Math.random to reorder', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(shuffle([1, 2, 3])).toEqual([2, 3, 1]);
  });

  it('handles empty and single lists', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle(['a'])).toEqual(['a']);
  });
});

describe('randomPage', () => {
  it.each([
    [0, 10],
    [-1, 10],
    [Number.NaN, 10],
    [5, 0],
    [10, 10],
  ])('is 1 for %s items of page size %s', (total, size) => {
    expect(randomPage(total, size)).toBe(1);
  });

  it('stays within the page count', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(randomPage(95, 10)).toBe(1);
    vi.spyOn(Math, 'random').mockReturnValue(0.9999);
    expect(randomPage(95, 10)).toBe(10);
  });
});
