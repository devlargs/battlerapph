import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createTimeStore, type TimeStore } from '#/lib/time-store';

export const POLL_INTERVAL_MS = 250;

export type PlayerHandle = {
  getCurrentTime: () => Promise<number>;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
};

export type PlayerState = 'unstarted' | 'playing' | 'paused' | 'ended' | 'buffering' | 'video cued';

export function useBattlePlayer(initialTime = 0) {
  const playerRef = useRef<PlayerHandle | null>(null);
  const [timeStore] = useState(() => createTimeStore(initialTime));
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    let cancelled = false;
    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      player
        .getCurrentTime()
        .then((seconds) => {
          if (!cancelled && Number.isFinite(seconds)) timeStore.set(seconds);
        })
        .catch(() => undefined);
    }, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isPlaying, timeStore]);

  const onChangeState = useCallback((state: PlayerState | string) => {
    if (state === 'playing') setIsPlaying(true);
    if (state === 'paused' || state === 'ended') setIsPlaying(false);
  }, []);

  const onReady = useCallback(() => setIsReady(true), []);

  const seekTo = useCallback(
    (seconds: number, options: { play?: boolean } = {}) => {
      timeStore.set(seconds);
      playerRef.current?.seekTo(seconds, true);
      if (options.play) setIsPlaying(true);
    },
    [timeStore]
  );

  const getCurrentTime = useCallback(() => timeStore.get(), [timeStore]);

  return {
    playerRef,
    timeStore,
    isPlaying,
    isReady,
    setPlaying: setIsPlaying,
    onChangeState,
    onReady,
    seekTo,
    getCurrentTime,
  };
}

export type BattlePlayer = ReturnType<typeof useBattlePlayer>;

export function useCurrentTime(store: TimeStore): number {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
