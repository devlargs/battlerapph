/** Waits for the queues that run in the browser. Each ends early when `signal` aborts. */
import type { StoreApi } from 'zustand';

export function sleep(ms: number, signal: AbortSignal) {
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

/** Resolves at the next change of the store that `isReady` accepts. */
export function untilStore<T>(
  store: Pick<StoreApi<T>, 'subscribe'>,
  isReady: (state: T) => boolean,
  signal: AbortSignal
) {
  return new Promise<void>((resolve) => {
    const finish = () => {
      unsubscribe();
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const unsubscribe = store.subscribe((state) => {
      if (isReady(state)) {
        finish();
      }
    });
    signal.addEventListener('abort', finish);
  });
}
