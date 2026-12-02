import { describe, expect, it } from 'vitest';
import { formatTimestamp } from './formatTimestamp';

describe('formatTimestamp', () => {
  it('formats seconds as mm:ss', () => {
    expect(formatTimestamp(245)).toBe('4:05');
    expect(formatTimestamp(0)).toBe('0:00');
    expect(formatTimestamp(59)).toBe('0:59');
    expect(formatTimestamp(60)).toBe('1:00');
  });

  it('handles invalid values', () => {
    expect(formatTimestamp(Number.NaN)).toBe('0:00');
    expect(formatTimestamp(-10)).toBe('0:00');
  });
});
