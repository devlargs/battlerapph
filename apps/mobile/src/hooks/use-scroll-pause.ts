import { useCallback, useEffect, useRef, useState } from 'react';

export const SCROLL_PAUSE_MS = 2500;

export function useScrollPause(delay = SCROLL_PAUSE_MS) {
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const onScrollStart = useCallback(() => {
    clearTimeout(timer.current);
    setIsUserScrolling(true);
  }, []);

  const onScrollStop = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIsUserScrolling(false), delay);
  }, [delay]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { isUserScrolling, onScrollStart, onScrollStop };
}
