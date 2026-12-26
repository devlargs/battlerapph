/**
 * The Generate Verse queue: battles are transcribed one at a time, in the order
 * they were added, while the console is used for other things.
 *
 * `localStorage` holds the queue and the store mirrors it, so it survives a
 * reload and every tab shows the same list. One tab at a time does the work,
 * the one holding the Web Lock (`startTranscriptionQueue`, mounted by the
 * layout). It follows the list: an entry that is removed is stopped.
 *
 * When YouTube blocks downloads the whole queue pauses, since every battle
 * would be refused. The pause is stored beside the list.
 */
import { create } from 'zustand';
import {
  generateBattleVerse,
  GenerateVerseError,
  TranscriptionUnavailableError,
  YoutubeBlockedError,
  type GenerateVerseFailure,
  type GenerateVerseStep,
} from '@/api/generateVerse';
import type { VerseGap } from '@/lib/generatedVerse';
import { getErrorMessage } from '@/utils/handleApiError';

const STORAGE_KEY = 'admin:transcription-queue';
const PAUSE_KEY = 'admin:transcription-queue-pause';
const LOCK_NAME = 'battlerapph:transcription-queue';
/** How long to wait before trying a service that is gone or busy again. */
export const UNAVAILABLE_RETRY_MS = 5000;
/**
 * How long the queue pauses after the first, second and every further YouTube
 * block in a row. The dev-server plugin keeps a Mac awake a little longer than
 * the longest one.
 */
const PAUSE_MINUTES = [15, 30, 60];
const PAUSE_CHECK_MS = 1000;

export interface QueueEntry {
  battleId: string;
  battleName: string;
  status: 'waiting' | 'running' | 'done' | 'failed';
  /** The step in progress while running. */
  step?: GenerateVerseStep;
  /** When that step began, for the elapsed time. */
  stepStartedAt?: number;
  /** Why the running entry is on hold: the local service is gone or busy. */
  onHold?: string;
  failedAt?: GenerateVerseFailure;
  message?: string;
  lineCount?: number;
  /** Long stretches of the video that got no line. */
  gaps?: VerseGap[];
}

export interface QueuePause {
  /** When the queue tries again. Once that has passed, it only counts refusals. */
  until: number;
  /** YouTube blocks in a row, without a successful download in between. */
  refusals: number;
}

interface TranscriptionQueueState {
  entries: QueueEntry[];
  pause: QueuePause | null;
  panelOpen: boolean;
}

function readStored(): QueueEntry[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function readPause(): QueuePause | null {
  try {
    const stored = JSON.parse(localStorage.getItem(PAUSE_KEY) ?? 'null');
    return Number.isFinite(stored?.until) && Number.isInteger(stored?.refusals) ? stored : null;
  } catch {
    return null;
  }
}

// Marked pure so a production build, where nothing renders the queue, drops the store.
export const useTranscriptionQueue = /* @__PURE__ */ create<TranscriptionQueueState>(() => ({
  entries: readStored(),
  pause: readPause(),
  panelOpen: false,
}));

/** Changes the stored list, not this tab's copy, which another tab may have outrun. */
function update(change: (entries: QueueEntry[]) => QueueEntry[]) {
  const entries = change(readStored());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  useTranscriptionQueue.setState({ entries });
  // With nothing left to wait for, the next battle that is added starts straight away.
  if (!entries.some(isActive)) {
    setPause(null);
  }
}

function setPause(pause: QueuePause | null) {
  if (pause) {
    localStorage.setItem(PAUSE_KEY, JSON.stringify(pause));
  } else {
    localStorage.removeItem(PAUSE_KEY);
  }
  useTranscriptionQueue.setState({ pause });
}

function pauseForYoutube() {
  const refusals = (readPause()?.refusals ?? 0) + 1;
  const minutes = PAUSE_MINUTES[Math.min(refusals, PAUSE_MINUTES.length) - 1];
  setPause({ until: Date.now() + minutes * 60_000, refusals });
}

/** Ends the pause now. Being refused again still makes the next pause longer. */
export function tryNow() {
  const pause = readPause();
  if (pause) {
    setPause({ ...pause, until: Date.now() });
  }
}

export const isActive = ({ status }: QueueEntry) => status === 'waiting' || status === 'running';

const waiting = ({ battleId, battleName }: QueueEntry): QueueEntry => ({
  battleId,
  battleName,
  status: 'waiting',
});

/** Adds the battle at the end. One that finished or failed before is queued again. */
export function addToQueue(battle: { id: string; name: string }) {
  update((entries) =>
    entries.some((entry) => entry.battleId === battle.id && isActive(entry))
      ? entries
      : [
          ...entries.filter((entry) => entry.battleId !== battle.id),
          { battleId: battle.id, battleName: battle.name, status: 'waiting' },
        ]
  );
}

/** Takes the battle out; if it is being transcribed, that stops. A save is never cut off. */
export function removeFromQueue(battleId: string) {
  update((entries) =>
    entries.filter(
      (entry) =>
        entry.battleId !== battleId || (entry.status === 'running' && entry.step === 'saving')
    )
  );
}

export function retryFailed() {
  update((entries) => [
    ...entries.filter(({ status }) => status !== 'failed'),
    ...entries.filter(({ status }) => status === 'failed').map(waiting),
  ]);
}

export function clearFinished() {
  update((entries) => entries.filter(isActive));
}

export function setQueuePanelOpen(panelOpen: boolean) {
  useTranscriptionQueue.setState({ panelOpen });
}

const isRunning = (battleId: string) =>
  useTranscriptionQueue
    .getState()
    .entries.some((entry) => entry.battleId === battleId && entry.status === 'running');

function updateRunning(battleId: string, changes: Partial<QueueEntry>) {
  update((entries) =>
    entries.map((entry) =>
      entry.battleId === battleId && entry.status === 'running' ? { ...entry, ...changes } : entry
    )
  );
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });
}

function untilSomethingWaits(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const finish = () => {
      unsubscribe();
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const unsubscribe = useTranscriptionQueue.subscribe(({ entries }) => {
      if (entries.some(({ status }) => status === 'waiting')) {
        finish();
      }
    });
    signal.addEventListener('abort', finish);
  });
}

/** Waits by the clock, not one long timer, which stands still while the computer sleeps. */
function untilPauseEnds(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const check = () => {
      const { pause } = useTranscriptionQueue.getState();
      if (signal.aborted || !pause || pause.until <= Date.now()) {
        clearInterval(timer);
        unsubscribe();
        signal.removeEventListener('abort', check);
        resolve();
      }
    };
    const timer = setInterval(check, PAUSE_CHECK_MS);
    const unsubscribe = useTranscriptionQueue.subscribe(check);
    signal.addEventListener('abort', check);
    check();
  });
}

async function transcribe({ battleId }: QueueEntry, signal: AbortSignal) {
  update((entries) =>
    entries.map((entry) =>
      entry.battleId === battleId
        ? { ...waiting(entry), status: 'running', step: 'downloading', stepStartedAt: Date.now() }
        : entry
    )
  );

  const abort = new AbortController();
  const cancel = () => abort.abort();
  signal.addEventListener('abort', cancel);
  const unsubscribe = useTranscriptionQueue.subscribe(() => {
    if (!isRunning(battleId)) {
      cancel();
    }
  });

  try {
    while (!abort.signal.aborted && isRunning(battleId)) {
      try {
        const { lineCount, gaps } = await generateBattleVerse(
          { id: battleId },
          {
            signal: abort.signal,
            onStep: (step) => {
              if (step === 'transcribing') {
                // The download went through, so YouTube is not blocking any more.
                setPause(null);
              }
              updateRunning(battleId, { step, stepStartedAt: Date.now(), onHold: undefined });
            },
          }
        );
        updateRunning(battleId, { status: 'done', lineCount, gaps });
      } catch (error) {
        if (abort.signal.aborted) {
          return;
        }
        if (error instanceof TranscriptionUnavailableError) {
          updateRunning(battleId, { onHold: error.message });
          await sleep(UNAVAILABLE_RETRY_MS, abort.signal);
          continue;
        }
        if (error instanceof YoutubeBlockedError) {
          pauseForYoutube();
          update((entries) =>
            entries.map((entry) => (entry.battleId === battleId ? waiting(entry) : entry))
          );
          return;
        }
        updateRunning(battleId, {
          status: 'failed',
          failedAt: error instanceof GenerateVerseError ? error.failedAt : 'start',
          message: getErrorMessage(error),
        });
      }
    }
  } finally {
    unsubscribe();
    signal.removeEventListener('abort', cancel);
  }
}

async function workThroughQueue(signal: AbortSignal) {
  if (signal.aborted) {
    return;
  }
  // Nothing runs while this tab takes over, so a running entry was cut off.
  update((entries) =>
    entries.map((entry) => (entry.status === 'running' ? waiting(entry) : entry))
  );
  while (!signal.aborted) {
    await untilPauseEnds(signal);
    if (signal.aborted) {
      return;
    }
    const next = useTranscriptionQueue
      .getState()
      .entries.find(({ status }) => status === 'waiting');
    if (next) {
      await transcribe(next, signal);
    } else {
      await untilSomethingWaits(signal);
    }
  }
}

/**
 * Follows the queue in this tab and works through it once no other tab does.
 * Returns the function that stops it; an unfinished battle then starts over the
 * next time a tab takes over.
 */
export function startTranscriptionQueue(): () => void {
  const stop = new AbortController();
  const follow = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === PAUSE_KEY || event.key === null) {
      useTranscriptionQueue.setState({ entries: readStored(), pause: readPause() });
    }
  };
  window.addEventListener('storage', follow);
  useTranscriptionQueue.setState({ entries: readStored(), pause: readPause() });

  navigator.locks
    .request(LOCK_NAME, { signal: stop.signal }, () => workThroughQueue(stop.signal))
    .catch((error) => {
      if (!stop.signal.aborted) {
        throw error;
      }
    });

  return () => {
    stop.abort();
    window.removeEventListener('storage', follow);
  };
}
