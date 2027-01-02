import { describe, expect, it } from 'vitest';
import {
  buildEditorRows,
  getRowIndexOfLine,
  includeCollapsedLines,
  pruneCollapsedRuns,
  remapCollapsedRuns,
  setEveryRunCollapsed,
} from './speaker-runs';
import { renumberVerseLinesWithIdMap, type EditableVerseLine } from './verse-lines';

const linesBy = (...speakers: string[]): EditableVerseLine[] =>
  speakers.map((speaker, id) => ({ id, timestamp: id, roundNumber: 1, speaker, text: `t${id}` }));

const spans = (lines: EditableVerseLine[], collapsed: [number, number][]) =>
  buildEditorRows(lines, new Map(collapsed)).map((row) => [row.startIndex, row.endIndex]);

describe('speaker runs', () => {
  const lines = linesBy('Host', 'Host ', 'Host', 'A', 'B', 'B');

  it('marks only the first line of two or more by the same speaker', () => {
    expect(buildEditorRows(lines, new Map()).map((row) => row.runLineCount)).toEqual([
      3, 0, 0, 0, 2, 0,
    ]);
  });

  it('never groups lines without a speaker', () => {
    expect(
      buildEditorRows(linesBy('', '', ' '), new Map()).every((row) => row.runLineCount === 0)
    ).toBe(true);
  });

  it('shows a collapsed run as one row', () => {
    const rows = buildEditorRows(lines, new Map([[0, 2]]));
    expect(rows.map((row) => [row.startIndex, row.endIndex])).toEqual([
      [0, 2],
      [3, 3],
      [4, 4],
      [5, 5],
    ]);
    expect(getRowIndexOfLine(rows, 1)).toBe(0);
    expect(getRowIndexOfLine(rows, 4)).toBe(2);
  });

  it('expands a run once it grows, shrinks or splits, and forgets it', () => {
    for (const changed of [
      linesBy('Host', 'Host', 'Host', 'Host'),
      linesBy('Host', 'Host', 'A'),
      linesBy('Host', 'A', 'Host'),
    ]) {
      const collapsed = new Map([[0, 2]]);
      expect(spans(changed, [[0, 2]])).toHaveLength(changed.length);
      expect(pruneCollapsedRuns(collapsed, [changed]).size).toBe(0);
    }
  });

  it('keeps a run that is collapsed in another list', () => {
    const collapsed = new Map([[4, 5]]);
    expect(pruneCollapsedRuns(collapsed, [lines.slice(0, 4), lines.slice(4)])).toBe(collapsed);
  });

  it('collapses and expands every run of one list, leaving the other list alone', () => {
    const shown = lines.slice(0, 4);
    const other = new Map([[4, 5]]);
    const collapsed = setEveryRunCollapsed(other, shown, true);
    expect([...collapsed]).toEqual([
      [4, 5],
      [0, 2],
    ]);
    expect([...setEveryRunCollapsed(collapsed, shown, false)]).toEqual([[4, 5]]);
  });

  it('follows its lines when others are inserted or deleted before it', () => {
    const inserted = [...lines];
    inserted.splice(3, 0, { ...lines[3]!, id: -1 });
    const { idMap } = renumberVerseLinesWithIdMap(inserted);
    expect([...remapCollapsedRuns(new Map([[4, 5]]), idMap)]).toEqual([[5, 6]]);

    const deleted = renumberVerseLinesWithIdMap(lines.slice(0, 5));
    expect(remapCollapsedRuns(new Map([[4, 5]]), deleted.idMap).size).toBe(0);
  });

  it('takes every line of a collapsed run that a range touches', () => {
    const rows = buildEditorRows(lines, new Map([[0, 2]]));
    expect([...includeCollapsedLines(new Set([3, 2]), lines, rows)].sort()).toEqual([0, 1, 2, 3]);
    expect([...includeCollapsedLines(new Set([4]), lines, rows)]).toEqual([4]);
  });
});
