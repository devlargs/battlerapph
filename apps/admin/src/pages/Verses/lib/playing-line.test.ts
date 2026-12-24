import { describe, expect, it } from 'vitest';
import { getPlayingLineIndex } from '@/pages/Verses/lib/playing-line';

const at = (...timestamps: number[]) => timestamps.map((timestamp) => ({ timestamp }));

describe('getPlayingLineIndex', () => {
  it('is the last line that has started', () => {
    expect(getPlayingLineIndex(at(5, 10, 20), 10)).toBe(1);
    expect(getPlayingLineIndex(at(5, 10, 20), 19.9)).toBe(1);
    expect(getPlayingLineIndex(at(5, 10, 20), 500)).toBe(2);
  });

  it('is nothing before the first line or without lines', () => {
    expect(getPlayingLineIndex(at(5, 10), 4.9)).toBe(-1);
    expect(getPlayingLineIndex([], 4)).toBe(-1);
  });

  it('takes the last of several lines with the same time', () => {
    expect(getPlayingLineIndex(at(5, 10, 10, 20), 11)).toBe(2);
  });

  it('is not thrown off by lines out of order or left at 0:00', () => {
    expect(getPlayingLineIndex(at(5, 10, 0, 20, 15), 12)).toBe(1);
    expect(getPlayingLineIndex(at(5, 10, 0, 20, 15), 16)).toBe(4);
  });
});
