import { describe, expect, it } from 'vitest';
import { escapeHtml, findCorrectedLine, parseLineCorrection } from './lineCorrection';

const verses = [
  { id: 1, uid: 'a', timestamp: 1, roundNumber: 1, speaker: 'X', text: 'Isa' },
  { id: 2, uid: 'b', timestamp: 2, roundNumber: 1, speaker: 'X', text: 'Dalawa' },
];

describe('parseLineCorrection', () => {
  it('reads a correction', () => {
    expect(
      parseLineCorrection('{"lineId":2,"lineUid":"b","original":"Dalawa","suggested":"Dalawa na"}')
    ).toEqual({ lineId: 2, lineUid: 'b', original: 'Dalawa', suggested: 'Dalawa na' });
  });

  it('returns null for anything else', () => {
    expect(parseLineCorrection('Typo in round 2')).toBeNull();
    expect(parseLineCorrection('{"lineId":"2","original":"a","suggested":"b"}')).toBeNull();
  });
});

describe('findCorrectedLine', () => {
  it('matches by uid, or by id without one', () => {
    expect(
      findCorrectedLine(verses, { lineId: 9, lineUid: 'b', original: '', suggested: '' })?.text
    ).toBe('Dalawa');
    expect(
      findCorrectedLine(verses, { lineId: 1, lineUid: null, original: '', suggested: '' })?.text
    ).toBe('Isa');
    expect(
      findCorrectedLine(verses, { lineId: 1, lineUid: 'zz', original: '', suggested: '' })
    ).toBeNull();
  });
});

describe('escapeHtml', () => {
  it('neutralises markup in user text', () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">&')).toBe(
      '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&amp;'
    );
  });
});
