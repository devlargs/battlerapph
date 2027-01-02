/**
 * Generate verse range: one job per battle, kept outside the editor so leaving
 * the page does not stop it. A finished job holds its lines until that battle's
 * editor takes them. In memory only: a reload stops and forgets them.
 */
import { create } from 'zustand';
import {
  GenerateVerseError,
  generateVerseRange,
  type GenerateVerseFailure,
  type GenerateVerseStep,
  type VerseRange,
} from '@/api/generateVerse';
import type { VerseGap } from '@/lib/generatedVerse';
import type { VerseLineJson } from '@/types/database';
import { getErrorMessage } from '@/utils/handleApiError';

export type VerseRangeJob = { range: VerseRange } & (
  | { status: 'running'; step: GenerateVerseStep; stepStartedAt: number; abort: AbortController }
  | { status: 'done'; verses: VerseLineJson[]; gaps: VerseGap[] }
  | { status: 'failed'; failedAt: GenerateVerseFailure; message: string }
);

// Marked pure so a production build, which has no range button, drops the store.
export const useVerseRanges = /* @__PURE__ */ create<{ jobs: Record<string, VerseRangeJob> }>(
  () => ({ jobs: {} })
);

function setJob(battleId: string, job: VerseRangeJob | null) {
  useVerseRanges.setState(({ jobs: { [battleId]: _previous, ...others } }) => ({
    jobs: job ? { ...others, [battleId]: job } : others,
  }));
}

export async function startVerseRange(
  battleId: string,
  youtubeId: string,
  names: string[],
  range: VerseRange
) {
  if (useVerseRanges.getState().jobs[battleId]?.status === 'running') {
    return;
  }
  const abort = new AbortController();
  const onStep = (step: GenerateVerseStep) => {
    if (!abort.signal.aborted) {
      setJob(battleId, { status: 'running', range, step, stepStartedAt: Date.now(), abort });
    }
  };
  onStep('downloading');

  try {
    const { verses, gaps } = await generateVerseRange(youtubeId, names, range, {
      onStep,
      signal: abort.signal,
    });
    if (!abort.signal.aborted) {
      setJob(battleId, { status: 'done', range, verses, gaps });
    }
  } catch (error) {
    if (!abort.signal.aborted) {
      setJob(battleId, {
        status: 'failed',
        range,
        failedAt: error instanceof GenerateVerseError ? error.failedAt : 'start',
        message: getErrorMessage(error),
      });
    }
  }
}

export function stopVerseRange(battleId: string) {
  const job = useVerseRanges.getState().jobs[battleId];
  if (job?.status === 'running') {
    job.abort.abort();
    setJob(battleId, null);
  }
}

/** Hands over a finished job, once. */
export function takeVerseRange(battleId: string) {
  const job = useVerseRanges.getState().jobs[battleId];
  if (job?.status !== 'done') {
    return null;
  }
  setJob(battleId, null);
  return job;
}
