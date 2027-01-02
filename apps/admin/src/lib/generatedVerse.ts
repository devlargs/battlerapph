/**
 * Turns a whisper.cpp transcript (the `transcription` array of its full JSON
 * output) into verse lines in the stored format, one line per bar. Pure, so
 * the same rules can be tested without a transcription run.
 */
import { formatTimestamp } from '@battlerapph/utils';
import { generateLineUid } from '@/api/verse-normalization';
import type { VerseLineJson } from '@/types/database';
import { correctEmceeNames } from './emceeNames';

/** Times are milliseconds from the start of the video. */
export interface WhisperOffsets {
  from: number;
  to: number;
}

export interface WhisperToken {
  text: string;
  offsets?: WhisperOffsets;
}

export interface WhisperSegment {
  text: string;
  offsets: WhisperOffsets;
  tokens?: WhisperToken[];
}

export interface GeneratedVerseOptions {
  /** The longest a line may be, in characters. A single longer word stays whole. */
  maxLength?: number;
  /** The battle's emcees, to spell their names right. */
  names?: string[];
  newUid?: () => string;
}

export const GENERATED_SPEAKER = 'Unassigned';

/** Where whisper.cpp is asked to cut a long run of words (`--max-len`). */
export const WHISPER_MAX_LENGTH = 60;
/**
 * whisper.cpp finishes the word it is in before it cuts, so its bars run a few
 * characters past `--max-len`. Lines get this much room before they are split
 * again; without it a whole 62-character bar would be cut in half.
 */
const WORD_OVERRUN = 12;

/** The longest a generated line may be, for a given whisper.cpp `--max-len`. */
export const barLengthLimit = (whisperMaxLength = WHISPER_MAX_LENGTH) =>
  whisperMaxLength + WORD_OVERRUN;

/** `[Music]`, `(applause)`, `*laughs*` and music symbols Whisper writes for non-speech. */
const NOISE = /\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|[♩♪♫♬]/g;
/** whisper.cpp's control tokens, such as `[_BEG_]` and `[_TT_150]`. */
const CONTROL_TOKEN = /^\[_.*\]$/;

export function cleanTranscriptText(text: string): string {
  return text
    .replace(NOISE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.…\s]+$/, '');
}

/** How far ahead a bar's word is looked for; the words skipped are removed noise tags. */
const MATCH_WINDOW = 8;

const comparable = (word: string) => word.toLowerCase().replace(/[.…]+$/, '');

interface TimedWord {
  word: string;
  from: number;
}

/** The segment's words with the time each one starts, from Whisper's token times. */
function timedWords(tokens: WhisperToken[] | undefined): TimedWord[] {
  const words: TimedWord[] = [];
  let open = false;
  for (const token of tokens ?? []) {
    if (!token.text || CONTROL_TOKEN.test(token.text)) {
      continue;
    }
    const parts = token.text.split(/\s+/);
    parts.forEach((part, index) => {
      // A piece after whitespace starts a new word; one before it continues the last.
      if (index > 0 || !open) {
        if (!part) {
          open = false;
          return;
        }
        words.push({ word: part, from: token.offsets?.from ?? NaN });
        open = true;
      } else if (part) {
        words[words.length - 1].word += part;
      }
    });
    if (/\s$/.test(token.text)) {
      open = false;
    }
  }
  return words;
}

/** Packs words, in order, into pieces no longer than `limit`. */
function pack(words: string[], limit: number): string[][] {
  const bars: string[][] = [];
  let current: string[] = [];
  let currentLength = 0;
  for (const word of words) {
    const nextLength = currentLength + (current.length ? 1 : 0) + word.length;
    if (current.length && nextLength > limit) {
      bars.push(current);
      current = [word];
      currentLength = word.length;
    } else {
      current.push(word);
      currentLength = nextLength;
    }
  }
  bars.push(current);
  return bars;
}

/**
 * Splits a segment into as few bars as fit `maxLength`, then evens them out so
 * the last bar is not a leftover word.
 */
function splitIntoBars(words: string[], maxLength: number): string[][] {
  const length = words.join(' ').length;
  if (length <= maxLength) {
    return [words];
  }
  const widest = pack(words, maxLength);
  for (let limit = Math.ceil(length / widest.length); limit < maxLength; limit += 1) {
    const bars = pack(words, limit);
    if (bars.length === widest.length) {
      return bars;
    }
  }
  return widest;
}

const toSeconds = (milliseconds: number) => Math.round(milliseconds / 10) / 100;

export function segmentsToVerseLines(
  segments: WhisperSegment[],
  { maxLength = barLengthLimit(), names = [], newUid = generateLineUid }: GeneratedVerseOptions = {}
): VerseLineJson[] {
  const lines: VerseLineJson[] = [];
  let previousText = '';
  let previousTime = 0;

  for (const segment of segments) {
    const text = cleanTranscriptText(segment.text ?? '');
    // Whisper repeats a line over silence or crowd noise; keep the first one only.
    if (!text || text.toLowerCase() === previousText) {
      continue;
    }
    previousText = text.toLowerCase();

    const from = Number(segment.offsets?.from) || 0;
    const to = Math.max(Number(segment.offsets?.to) || 0, from);
    const bars = splitIntoBars(text.split(' '), Math.max(1, maxLength));
    const timed = bars.length > 1 ? timedWords(segment.tokens) : [];
    let cursor = 0;

    bars.forEach((bar, index) => {
      // Find each word in Whisper's word list, in order, so a bar starts at its first word's time.
      let wordTime = NaN;
      bar.forEach((word, wordIndex) => {
        const found = timed.findIndex(
          (candidate, at) =>
            at >= cursor &&
            at < cursor + MATCH_WINDOW &&
            comparable(candidate.word) === comparable(word)
        );
        if (found === -1) {
          return;
        }
        if (wordIndex === 0) {
          wordTime = timed[found].from;
        }
        cursor = found + 1;
      });

      const spread = from + ((to - from) * index) / bars.length;
      const inSegment = Number.isFinite(wordTime) && wordTime >= from && wordTime <= to;
      const time = index === 0 ? from : inSegment ? wordTime : spread;
      previousTime = Math.max(previousTime, toSeconds(time));

      lines.push({
        id: lines.length + 1,
        uid: newUid(),
        timestamp: previousTime,
        roundNumber: null,
        speaker: GENERATED_SPEAKER,
        text: correctEmceeNames(bar.join(' '), names),
      });
    });
  }

  return lines;
}

/** Seconds from the start of the video. */
export interface VerseGap {
  from: number;
  to: number;
}

/** The shortest stretch without a line worth pointing out; a pause or a chant is shorter. */
const GAP_SECONDS = 60;

/** The stretches of the transcribed part in which no line starts, in time order. */
export function findVerseGaps(lines: { timestamp: number }[], { from, to }: VerseGap): VerseGap[] {
  const times = [from, ...lines.map((line) => line.timestamp), to];
  return times
    .slice(1)
    .map((time, index) => ({ from: times[index], to: time }))
    .filter((gap) => gap.to - gap.from >= GAP_SECONDS);
}

/** "17:56 to 35:25", or several of them joined. */
export const formatVerseGaps = (gaps: VerseGap[]) =>
  gaps.map(({ from, to }) => `${formatTimestamp(from)} to ${formatTimestamp(to)}`).join(', ');
