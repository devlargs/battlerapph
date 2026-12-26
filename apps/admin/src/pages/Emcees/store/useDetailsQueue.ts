/**
 * The Generate Details queue: emcees are looked up one at a time, in the order
 * they were added, while the console is used for other things. It works like the
 * Generate Verse queue (`useTranscriptionQueue`): `localStorage` holds the list,
 * the store mirrors it, and the tab holding the Web Lock does the work and stops
 * an entry that leaves the list.
 */
import { create } from 'zustand';
import {
  generateEmceeDetails,
  SearchUnavailableError,
  type GenerateEmceeProgress,
} from '@/api/generateEmcee';
import type { GeneratedField } from '@/lib/generatedEmcee';
import { sleep, untilStore } from '@/lib/waits';
import { getErrorMessage } from '@/utils/handleApiError';

const STORAGE_KEY = 'admin:emcee-details-queue';
const LOCK_NAME = 'battlerapph:emcee-details-queue';
/** How long to wait before trying a service that is gone or busy again. */
export const UNAVAILABLE_RETRY_MS = 5000;

export interface DetailsEntry {
  emceeId: string;
  alias: string;
  status: 'waiting' | 'running' | 'done' | 'failed';
  /** What is happening right now while running. */
  progress?: GenerateEmceeProgress;
  /** When the search began, for the elapsed time. */
  startedAt?: number;
  /** Why the running entry is on hold: the local service is gone or busy. */
  onHold?: string;
  /** The details that were added, which can be none. */
  filled?: GeneratedField[];
  /** Why it failed. */
  message?: string;
}

function readStored(): DetailsEntry[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// Marked pure so a production build, where nothing renders the queue, drops the store.
export const useDetailsQueue = /* @__PURE__ */ create<{ entries: DetailsEntry[] }>(() => ({
  entries: readStored(),
}));

/** Changes the stored list, not this tab's copy, which another tab may have outrun. */
function update(change: (entries: DetailsEntry[]) => DetailsEntry[]) {
  const entries = change(readStored());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  useDetailsQueue.setState({ entries });
}

export const isActive = ({ status }: DetailsEntry) => status === 'waiting' || status === 'running';

const waiting = ({ emceeId, alias }: DetailsEntry): DetailsEntry => ({
  emceeId,
  alias,
  status: 'waiting',
});

/** Adds the emcee at the end. One that finished or failed before is queued again. */
export function addToQueue({ id, alias }: { id: string; alias: string }) {
  update((entries) =>
    entries.some((entry) => entry.emceeId === id && isActive(entry))
      ? entries
      : [
          ...entries.filter(({ emceeId }) => emceeId !== id),
          { emceeId: id, alias, status: 'waiting' },
        ]
  );
}

/** Takes the emcee out; if it is being looked up, that stops. A save is never cut off. */
export function removeFromQueue(emceeId: string) {
  update((entries) =>
    entries.filter(
      (entry) =>
        entry.emceeId !== emceeId ||
        (entry.status === 'running' && entry.progress?.step === 'saving')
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

const isRunning = (id: string) =>
  useDetailsQueue
    .getState()
    .entries.some(({ emceeId, status }) => emceeId === id && status === 'running');

function updateRunning(id: string, changes: Partial<DetailsEntry>) {
  update((entries) =>
    entries.map((entry) =>
      entry.emceeId === id && entry.status === 'running' ? { ...entry, ...changes } : entry
    )
  );
}

async function generate({ emceeId }: DetailsEntry, signal: AbortSignal) {
  const start = (): Partial<DetailsEntry> => ({
    status: 'running',
    progress: { step: 'starting' },
    startedAt: Date.now(),
    onHold: undefined,
  });
  update((entries) =>
    entries.map((entry) => (entry.emceeId === emceeId ? { ...waiting(entry), ...start() } : entry))
  );

  const abort = new AbortController();
  const cancel = () => abort.abort();
  signal.addEventListener('abort', cancel);
  const unsubscribe = useDetailsQueue.subscribe(() => {
    if (!isRunning(emceeId)) {
      cancel();
    }
  });

  try {
    while (!abort.signal.aborted && isRunning(emceeId)) {
      try {
        const filled = await generateEmceeDetails(emceeId, {
          signal: abort.signal,
          onProgress: (progress) => updateRunning(emceeId, { progress }),
        });
        updateRunning(emceeId, { status: 'done', filled });
      } catch (error) {
        if (abort.signal.aborted) {
          return;
        }
        if (error instanceof SearchUnavailableError) {
          updateRunning(emceeId, { onHold: error.message });
          await sleep(UNAVAILABLE_RETRY_MS, abort.signal);
          if (!abort.signal.aborted) {
            updateRunning(emceeId, start());
          }
          continue;
        }
        updateRunning(emceeId, { status: 'failed', message: getErrorMessage(error) });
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
  const isWaiting = ({ status }: DetailsEntry) => status === 'waiting';
  while (!signal.aborted) {
    const next = useDetailsQueue.getState().entries.find(isWaiting);
    if (next) {
      await generate(next, signal);
    } else {
      await untilStore(useDetailsQueue, ({ entries }) => entries.some(isWaiting), signal);
    }
  }
}

/**
 * Follows the queue in this tab and works through it once no other tab does.
 * Returns the function that stops it; an unfinished emcee then starts over the
 * next time a tab takes over.
 */
export function startDetailsQueue(): () => void {
  const stop = new AbortController();
  const follow = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      useDetailsQueue.setState({ entries: readStored() });
    }
  };
  window.addEventListener('storage', follow);
  useDetailsQueue.setState({ entries: readStored() });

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
