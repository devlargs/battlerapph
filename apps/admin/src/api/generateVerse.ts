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
  segmentsToVerseLines,
  WHISPER_MAX_LENGTH,
  type WhisperSegment,
} from '@/lib/generatedVerse';
import { getErrorMessage } from '@/utils/handleApiError';
import { queryClient } from '@/utils/queryClient';
import { battleKeys, fetchBattleVerses, saveBattleVerses } from './battles';

const ENDPOINT = '/__dev/generate-verse';

export type GenerateVerseStep = 'downloading' | 'transcribing' | 'saving';

/** The step that failed, or `start` when generation could not begin at all. */
export type GenerateVerseFailure = GenerateVerseStep | 'start';

export class GenerateVerseError extends Error {
  constructor(
    readonly failedAt: GenerateVerseFailure,
    message: string
  ) {
    super(message);
    this.name = 'GenerateVerseError';
  }
}

type TranscriptLine =
  | { step: 'downloading' | 'transcribing' }
  | { step: 'done'; segments: WhisperSegment[]; maxLength?: number }
  | { step: 'error'; stage?: string; message?: string };

const NO_ENDPOINT =
  'The local transcription service did not answer. Run the console with `npm run admin` and try again.';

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

async function requestTranscript(
  youtubeId: string,
  { onStep, signal }: GenerateVerseOptions
): Promise<{ segments: WhisperSegment[]; maxLength: number }> {
  let step: GenerateVerseStep = 'downloading';
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ youtubeId }),
      signal,
    });
    if (!response.body || !response.headers.get('Content-Type')?.includes('ndjson')) {
      throw new GenerateVerseError('start', NO_ENDPOINT);
    }

    for await (const line of readNdjson<TranscriptLine>(response.body)) {
      if (line.step === 'downloading' || line.step === 'transcribing') {
        step = line.step;
        onStep?.(step);
      } else if (line.step === 'done') {
        return { segments: line.segments ?? [], maxLength: line.maxLength ?? WHISPER_MAX_LENGTH };
      } else if (line.step === 'error') {
        const failedAt =
          line.stage === 'setup' || line.stage === 'request'
            ? 'start'
            : line.stage === 'transcribe'
              ? 'transcribing'
              : 'downloading';
        throw new GenerateVerseError(failedAt, line.message || 'Something went wrong.');
      }
    }
  } catch (error) {
    if (error instanceof GenerateVerseError || signal?.aborted) {
      throw error;
    }
    // The connection dropped or the answer was not ours: the dev server is gone.
    throw new GenerateVerseError(step, NO_ENDPOINT);
  }
  throw new GenerateVerseError(
    step,
    'The transcription stopped before it finished. Check that the dev server is still running.'
  );
}

/**
 * Transcribes the battle's video and saves the lines. Rejects with a
 * `GenerateVerseError` naming the failed step; nothing is saved unless it
 * resolves. A battle that already has lines is refused, and a save that lost a
 * race with another admin fails the stale check like any editor save.
 */
export async function generateBattleVerse(
  battle: { id: string },
  options: GenerateVerseOptions = {}
): Promise<{ lineCount: number }> {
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

  const { segments, maxLength } = await requestTranscript(current.youtubeId, options);
  const verses = segmentsToVerseLines(segments, { maxLength: barLengthLimit(maxLength) });
  if (verses.length === 0) {
    throw new GenerateVerseError('transcribing', 'No speech was found in this video.');
  }

  options.signal?.throwIfAborted();
  options.onStep?.('saving');
  try {
    await saveBattleVerses(battle.id, { verses, expectedRevision: current.versesRevision });
  } catch (error) {
    throw new GenerateVerseError('saving', getErrorMessage(error));
  }
  await queryClient.invalidateQueries({ queryKey: battleKeys.all });
  return { lineCount: verses.length };
}
