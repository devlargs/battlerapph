import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SubscribeToPlayback } from '@/hooks/useYoutubePlayer';
import { getPlayingLineIndex } from '@/pages/Verses/lib/playing-line';

/**
 * The time of the line being said, or null while the video does not play. A time
 * and not an id, so lines with the same time agree and a line given a new time
 * drops out.
 */
export function usePlayingLine(
  subscribeToPlayback: SubscribeToPlayback,
  lines: { timestamp: number }[]
) {
  const linesRef = useRef(lines);
  const [playingTimestamp, setPlayingTimestamp] = useState<number | null>(null);

  useLayoutEffect(() => {
    linesRef.current = lines;
  });

  useEffect(
    () =>
      subscribeToPlayback(({ time, isPlaying }) => {
        const line = isPlaying
          ? linesRef.current[getPlayingLineIndex(linesRef.current, time)]
          : undefined;
        setPlayingTimestamp(line?.timestamp ?? null);
      }),
    [subscribeToPlayback]
  );

  return playingTimestamp;
}
