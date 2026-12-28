import type { LineCorrectionsReviewData } from '@/api/feedbacks';
import type { VerseLineJson } from '@/types/database';
import {
  findCorrectedLine,
  parseLineCorrection,
  type LineCorrectionContent,
} from '@/utils/lineCorrection';

export interface DiffPart {
  text: string;
  changed: boolean;
}

const tokens = (text: string) => text.match(/\s+|\S+/g) ?? [];
const isSpace = (token: string) => !token.trim();

function toParts(words: string[], kept: Set<number>): DiffPart[] {
  const parts: DiffPart[] = [];
  words.forEach((text, index) => {
    // The space between two changed words belongs to the change.
    const joinsChanges =
      isSpace(text) &&
      index > 0 &&
      index < words.length - 1 &&
      !kept.has(index - 1) &&
      !kept.has(index + 1);
    const changed = !kept.has(index) || joinsChanges;
    const last = parts[parts.length - 1];
    if (last?.changed === changed) {
      last.text += text;
    } else {
      parts.push({ text, changed });
    }
  });
  return parts;
}

/** The words that differ on each side, by longest common subsequence. */
export function diffWords(before: string, after: string) {
  const a = tokens(before);
  const b = tokens(after);
  // Matching a word outweighs any number of matching spaces.
  const weight = (token: string) => (isSpace(token) ? 1 : 10_000);
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i][j] =
        a[i] === b[j]
          ? best[i + 1][j + 1] + weight(a[i])
          : Math.max(best[i + 1][j], best[i][j + 1]);
    }
  }
  const keptBefore = new Set<number>();
  const keptAfter = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) {
      keptBefore.add(i++);
      keptAfter.add(j++);
    } else if (best[i + 1][j] >= best[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return { before: toParts(a, keptBefore), after: toParts(b, keptAfter) };
}

type ReviewItem = LineCorrectionsReviewData['items'][number];

export interface CorrectionChange extends ReviewItem {
  /** Null when the content is not a line correction. */
  correction: LineCorrectionContent | null;
  /** The stored line, null when the battle no longer has it. */
  line: VerseLineJson | null;
  /** 1-based place in the transcript, null without a line. */
  number: number | null;
  hasRhymeTags: boolean;
  annotationCount: number;
  canApprove: boolean;
}

export type ReviewSection =
  | { type: 'change'; change: CorrectionChange }
  | { type: 'gap'; start: number; lines: VerseLineJson[] };

/** Corrections in transcript order with the untouched lines between them; those without a line go last. */
export function buildReview(data: LineCorrectionsReviewData): ReviewSection[] {
  const tagged = new Set(data.taggedLineIds);
  const byIndex = new Map<number, CorrectionChange[]>();
  const withoutLine: CorrectionChange[] = [];

  for (const item of data.items) {
    const correction = parseLineCorrection(item.content);
    const line = correction ? findCorrectedLine(data.lines, correction) : null;
    const index = line ? data.lines.indexOf(line) : -1;
    const change: CorrectionChange = {
      ...item,
      correction,
      line,
      number: line ? index + 1 : null,
      hasRhymeTags: Boolean(line && tagged.has(line.id)),
      annotationCount: line
        ? data.annotations
            .filter(({ lineUid, lineId }) => (lineUid ? lineUid === line.uid : lineId === line.id))
            .reduce((total, { count }) => total + count, 0)
        : 0,
      canApprove: item.status === 'pending' && Boolean(line) && line?.text === correction?.original,
    };
    if (line) {
      byIndex.set(index, [...(byIndex.get(index) ?? []), change]);
    } else {
      withoutLine.push(change);
    }
  }

  const sections: ReviewSection[] = [];
  let next = 0;
  const addGap = (end: number) => {
    if (end > next) {
      sections.push({ type: 'gap', start: next + 1, lines: data.lines.slice(next, end) });
    }
  };
  for (const index of [...byIndex.keys()].sort((x, y) => x - y)) {
    addGap(index);
    byIndex.get(index)?.forEach((change) => sections.push({ type: 'change', change }));
    next = index + 1;
  }
  if (byIndex.size > 0) {
    addGap(data.lines.length);
  }
  withoutLine.forEach((change) => sections.push({ type: 'change', change }));
  return sections;
}

export type Decision = 'approve' | 'reject' | 'later';

const lineCount = (count: number) => `${count} ${count === 1 ? 'line' : 'lines'}`;

/** The apply button's label: what pressing it does. */
export function applyLabel(approve: number, reject: number) {
  if (approve && reject) {
    return `Approve ${approve}, reject ${reject}`;
  }
  if (approve) {
    return `Approve ${lineCount(approve)}`;
  }
  return reject ? `Reject ${lineCount(reject)}` : 'Nothing to apply';
}
