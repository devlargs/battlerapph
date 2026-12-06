import { describe, expect, it } from 'vitest';
import { containsPattern, pageRange, quotedContainsPattern, toPageInfo } from '../index';

describe('search patterns', () => {
  it('wraps a term in wildcards', () => {
    expect(containsPattern('  loonie ')).toBe('%loonie%');
  });

  it('escapes wildcard characters', () => {
    expect(containsPattern('100%')).toBe('%100\\%%');
    expect(containsPattern('a_b\\c')).toBe('%a\\_b\\\\c%');
  });

  it('quotes for an OR filter', () => {
    expect(quotedContainsPattern('say "hi"')).toBe('"%say \\"hi\\"%"');
    expect(quotedContainsPattern('100%')).toBe('"%100\\\\%%"');
  });
});

describe('pages', () => {
  it('gives the row range of a page', () => {
    expect(pageRange(1, 10)).toEqual([0, 9]);
    expect(pageRange(2, 10)).toEqual([10, 19]);
    expect(pageRange(0, 10)).toEqual([0, 9]);
    expect(pageRange()).toEqual([0, 9]);
  });

  it('describes a page', () => {
    expect(toPageInfo(25, 2, 10)).toEqual({
      totalCount: 25,
      totalPages: 3,
      currentPage: 2,
      hasNextPage: true,
      hasPreviousPage: true,
    });
    expect(toPageInfo(0)).toEqual({
      totalCount: 0,
      totalPages: 0,
      currentPage: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  });
});
