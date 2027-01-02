import { JUDGING_ROUND, stripHtml } from '@battlerapph/utils';
import { GENERATED_SPEAKER } from '@/lib/generatedVerse';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

const PLACEHOLDER = /^judge (\d+)$/i;

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const isPlaceholder = (speaker: string) => PLACEHOLDER.test(speaker.trim());

const isUnassigned = (speaker: string) => !speaker.trim() || sameName(speaker, GENERATED_SPEAKER);

function getJudgingSpeaker(
  lines: EditableVerseLine[],
  lineIds: ReadonlySet<number>,
  battlers: string[]
): string {
  const moved = lines.filter((line) => lineIds.has(line.id));
  const others = lines.filter((line) => !lineIds.has(line.id));
  const speaker = moved[0]?.speaker ?? '';
  const canKeep =
    !isUnassigned(speaker) &&
    moved.every((line) => line.speaker === speaker) &&
    !battlers.some((battler) => sameName(battler, speaker)) &&
    !(isPlaceholder(speaker) && others.some((line) => sameName(line.speaker, speaker)));
  if (canKeep) {
    return speaker;
  }

  const highest = others.reduce(
    (max, line) => Math.max(max, Number(line.speaker.trim().match(PLACEHOLDER)?.[1] ?? 0)),
    0
  );
  return `Judge ${highest + 1}`;
}

/** Puts the given lines in Judging as one judge's comment, told apart by their speaker. */
export function moveLinesToJudging(
  lines: EditableVerseLine[],
  lineIds: ReadonlySet<number>,
  battlers: string[]
): { lines: EditableVerseLine[]; speaker: string } {
  const speaker = getJudgingSpeaker(lines, lineIds, battlers);
  return {
    speaker,
    lines: lines.map((line) =>
      lineIds.has(line.id) ? { ...line, roundNumber: JUDGING_ROUND, speaker } : line
    ),
  };
}

/**
 * What moving the given lines would do: put them in Judging, only change who speaks
 * them because all are there already, or nothing.
 */
export function getJudgingMove(
  lines: EditableVerseLine[],
  lineIds: ReadonlySet<number>,
  battlers: string[]
): 'move' | 'regroup' | 'none' {
  const selected = lines.filter((line) => lineIds.has(line.id));
  if (selected.some((line) => line.roundNumber !== JUDGING_ROUND)) {
    return 'move';
  }
  const speaker = getJudgingSpeaker(lines, lineIds, battlers);
  return selected.some((line) => line.speaker !== speaker) ? 'regroup' : 'none';
}

type TranscriptLine = {
  timestamp: number;
  roundNumber?: number | null;
  speaker: string;
  text: string;
  hidden?: boolean;
};

export type JudgeComment = {
  /** The speaker, when it is a name and not a placeholder. */
  name: string | null;
  speaker: string;
  start: number;
  end: number;
  lines: string[];
};

/** Each judge's comment in the transcript's Judging section, in the order they were said. */
export function getJudgeComments(lines: TranscriptLine[], battlers: string[]): JudgeComment[] {
  const comments: JudgeComment[] = [];
  const bySpeaker = new Map<string, JudgeComment>();
  let unassignedRun: JudgeComment | null = null;

  for (const line of lines) {
    const text = line.text.trim();
    if (line.hidden || !text) {
      continue;
    }
    if (
      line.roundNumber !== JUDGING_ROUND ||
      battlers.some((battler) => sameName(battler, line.speaker))
    ) {
      unassignedRun = null;
      continue;
    }

    const unassigned = isUnassigned(line.speaker);
    const key = line.speaker.trim().toLowerCase();
    let comment: JudgeComment | null | undefined = unassigned ? unassignedRun : bySpeaker.get(key);
    if (!comment) {
      const speaker = unassigned ? GENERATED_SPEAKER : line.speaker.trim();
      comment = {
        name: unassigned || isPlaceholder(speaker) ? null : speaker,
        speaker,
        start: line.timestamp,
        end: line.timestamp,
        lines: [],
      };
      comments.push(comment);
      if (!unassigned) {
        bySpeaker.set(key, comment);
      }
    }
    unassignedRun = unassigned ? comment : null;
    comment.lines.push(text);
    comment.end = Math.max(comment.end, line.timestamp);
  }

  return comments;
}

const toWords = (value: string) =>
  ` ${value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()} `;

/** Whether a saved judge already has this comment, also after small edits to it. */
export function isCommentUsed(
  comment: JudgeComment,
  saved: { name: string; content: string }[]
): boolean {
  return saved.some((judge) => {
    if (comment.name && sameName(comment.name, judge.name)) {
      return true;
    }
    const content = toWords(judge.content);
    const found = comment.lines.filter((line) => content.includes(toWords(line)));
    return found.length * 2 >= comment.lines.length;
  });
}

/** Comments are plain text; one saved by the former rich-text editor loses its tags. */
export function toPlainComment(content: string): string {
  return /^\s*<\/?[a-z]/i.test(content) ? stripHtml(content) : content;
}
