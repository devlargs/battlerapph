/**
 * Generate Verse: drafts an Empty battle's lines from its YouTube audio. The
 * transcription runs on this machine, behind the dev server's
 * `/__dev/generate-verse` (dev/generate-verse-plugin.mjs), which is the one
 * place this console calls `fetch` itself. The lines are then saved like an
 * editor save, so the same validation and stale check apply.
 *
 * Only the locally running console reaches this module; a built console has
 * neither the button nor the endpoint.
 */
import {
  barLengthLimit,
  findVerseGaps,
  segmentsToVerseLines,
  WHISPER_MAX_LENGTH,
  type VerseGap,
  type WhisperSegment,
} from '@/lib/generatedVerse';
import type { VerseLineJson } from '@/types/database';
import { getErrorMessage } from '@/utils/handleApiError';
import { queryClient } from '@/utils/queryClient';
import { battleKeys, fetchBattleVerses, saveBattleVerses } from './battles';

const ENDPOINT = '/__dev/generate-verse';

/** `waiting` is only for a range: the service is still busy with another video. */
export type GenerateVerseStep = 'waiting' | 'downloading' | 'transcribing' | 'saving';

/** The step that failed, or `start` when generation could not begin at all. */
export type GenerateVerseFailure = Exclude<GenerateVerseStep, 'waiting'> | 'start';

export class GenerateVerseError extends Error {
  constructor(
    readonly failedAt: GenerateVerseFailure,
    message: string
  ) {
    super(message);
    this.name = 'GenerateVerseError';
  }
}

/**
 * The local service is gone, restarting or still busy with another job. That
 * says nothing about the battle, so it can simply be tried again.
 */
export class TranscriptionUnavailableError extends Error {}

/**
 * YouTube refuses downloads from this machine for now (its bot check or a rate
 * limit). Any other battle would be refused too, so the queue has to wait.
 */
export class YoutubeBlockedError extends Error {}

type TranscriptLine =
  | { step: 'waiting' | 'downloading' | 'transcribing' }
  | ({ step: 'done'; segments: WhisperSegment[]; maxLength?: number } & Partial<VerseGap>)
  | { step: 'error'; stage?: string; message?: string };

const NO_SERVICE =
  'The local transcription service does not answer. Check that `npm run admin` is running.';
const SERVICE_BUSY = 'The local transcription service is still busy with another video.';

/** Yields each JSON line of an NDJSON response as it arrives. */
export async function* readNdjson<T>(body: ReadableStream<Uint8Array>): AsyncGenerator<T> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffered = '';
  for (;;) {
    const { done, value } = await reader.read();
    buffered += decoder.decode(value, { stream: !done });
    const lines = buffered.split('\n');
    buffered = done ? '' : (lines.pop() ?? '');
    for (const line of lines) {
      if (line.trim()) {
        yield JSON.parse(line) as T;
      }
    }
    if (done) {
      return;
    }
  }
}

export interface GenerateVerseOptions {
  onStep?: (step: GenerateVerseStep) => void;
  /** Stops the download or transcription. Nothing has been saved by then. */
  signal?: AbortSignal;
}

/** Seconds of the video. No end means the end of the video. */
export interface VerseRange {
  start: number;
  end: number | null;
}

interface GeneratedLines {
  verses: VerseLineJson[];
  /** Long stretches that got no line. */
  gaps: VerseGap[];
}

async function requestLines(
  youtubeId: string,
  { onStep, signal }: GenerateVerseOptions,
  range?: VerseRange
): Promise<GeneratedLines> {
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ youtubeId, ...range }),
      signal,
    });
    if (response.status === 409) {
      throw new TranscriptionUnavailableError(SERVICE_BUSY);
    }
    if (!response.body || !response.headers.get('Content-Type')?.includes('ndjson')) {
      throw new TranscriptionUnavailableError(NO_SERVICE);
    }

    for await (const line of readNdjson<TranscriptLine>(response.body)) {
      if (line.step === 'waiting' || line.step === 'downloading' || line.step === 'transcribing') {
        onStep?.(line.step);
      } else if (line.step === 'done') {
        const verses = segmentsToVerseLines(line.segments ?? [], {
          maxLength: barLengthLimit(line.maxLength ?? WHISPER_MAX_LENGTH),
        });
        if (verses.length === 0) {
          throw new GenerateVerseError(
            'transcribing',
            `No speech was found in this ${range ? 'part of the ' : ''}video.`
          );
        }
        const { from = 0, to = from } = line;
        return { verses, gaps: findVerseGaps(verses, { from, to }) };
      } else if (line.step === 'error') {
        if (line.stage === 'blocked') {
          throw new YoutubeBlockedError(line.message);
        }
        const failedAt =
          line.stage === 'setup' || line.stage === 'request' || line.stage === 'range'
            ? 'start'
            : line.stage === 'transcribe'
              ? 'transcribing'
              : 'downloading';
        throw new GenerateVerseError(failedAt, line.message || 'Something went wrong.');
      }
    }
  } catch (error) {
    if (
      error instanceof GenerateVerseError ||
      error instanceof TranscriptionUnavailableError ||
      error instanceof YoutubeBlockedError ||
      signal?.aborted
    ) {
      throw error;
    }
    // The connection dropped or the answer was not ours: the dev server is gone.
    throw new TranscriptionUnavailableError(NO_SERVICE);
  }
  throw new TranscriptionUnavailableError(NO_SERVICE);
}

/**
 * Transcribes the battle's video and saves the lines. Rejects with a
 * `GenerateVerseError` naming the failed step, or with a
 * `TranscriptionUnavailableError` or `YoutubeBlockedError` when it should be
 * tried again later; nothing is saved unless it resolves. A battle that already has lines is refused, and a save that lost a
 * race with another admin fails the stale check like any editor save.
 */
export async function generateBattleVerse(
  battle: { id: string },
  options: GenerateVerseOptions = {}
): Promise<{ lineCount: number; gaps: VerseGap[] }> {
  let current;
  try {
    current = await fetchBattleVerses(battle.id);
  } catch (error) {
    throw new GenerateVerseError('start', getErrorMessage(error));
  }
  if (!current) {
    throw new GenerateVerseError('start', 'This battle no longer exists.');
  }
  if (current.verses.length > 0) {
    throw new GenerateVerseError(
      'start',
      'This battle already has verse lines. Open the editor to change them.'
    );
  }
  if (!current.youtubeId) {
    throw new GenerateVerseError(
      'start',
      'This battle has no YouTube video, so there is nothing to transcribe.'
    );
  }

  const { verses, gaps } = await requestLines(current.youtubeId, options);

  options.signal?.throwIfAborted();
  options.onStep?.('saving');
  try {
    await saveBattleVerses(battle.id, { verses, expectedRevision: current.versesRevision });
  } catch (error) {
    throw new GenerateVerseError('saving', getErrorMessage(error));
  }
  await queryClient.invalidateQueries({ queryKey: battleKeys.all });
  return { lineCount: verses.length, gaps };
}

/**
 * Transcribes a part of a video and saves nothing: the lines, timed from the
 * start of the video, are for the open editor. Rejects like `generateBattleVerse`.
 */
export const generateVerseRange = (
  youtubeId: string,
  range: VerseRange,
  options: GenerateVerseOptions = {}
) => requestLines(youtubeId, options, range);
