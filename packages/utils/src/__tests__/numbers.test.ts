import { describe, expect, it } from 'vitest';
import { formatCount, formatViewCount } from '../index';

describe('formatViewCount', () => {
  it.each([
    [undefined, '0 views'],
    [null, '0 views'],
    [0, '0 views'],
    [-5, '0 views'],
    [999, '999 views'],
    [12_400, '12K views'],
    [999_499, '999K views'],
    [1_250_000, '1.3M views'],
    [3_000_000, '3.0M views'],
  ])('formats %s as %s', (views, expected) => {
    expect(formatViewCount(views)).toBe(expected);
  });
});

describe('formatCount', () => {
  it.each([
    [undefined, '0'],
    [null, '0'],
    [-3, '0'],
    [999, '999'],
    [8_910, '8,910'],
    [1_234_567, '1,234,567'],
  ])('formats %s as %s', (value, expected) => {
    expect(formatCount(value)).toBe(expected);
  });
});
