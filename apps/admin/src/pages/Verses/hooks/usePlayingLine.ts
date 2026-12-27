import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SubscribeToPlayback } from '@/hooks/useYoutubePlayer';
import { getPlayingLineIndex } from '@/pages/Verses/lib/playing-line';

export type LinePlayback = 'playing' | 'paused';

type PlayingLine = { timestamp: number; playback: LinePlayback };

/**
 * The time of the line the video is on, and whether it plays. A time and not an
 * id, so lines with the same time agree and a line given a new time drops out.
 * The state changes only when the line or the playback does, not on each report.
 */
export function usePlayingLine(
  subscribeToPlayback: SubscribeToPlayback,
  lines: { timestamp: number }[]
) {
  const linesRef = useRef(lines);
  const [playingLine, setPlayingLine] = useState<PlayingLine | null>(null);

  useLayoutEffect(() => {
    linesRef.current = lines;
  });

  useEffect(
    () =>
      subscribeToPlayback(({ time, isPlaying }) => {
        setPlayingLine((current) => {
          // Right after a jump a pause can report the old time, so keep the line.
          if (!isPlaying) {
            return current && { ...current, playback: 'paused' };
          }

          const line = linesRef.current[getPlayingLineIndex(linesRef.current, time)];
          if (!line) {
            return null;
          }
          return current?.playback === 'playing' && current.timestamp === line.timestamp
            ? current
            : { timestamp: line.timestamp, playback: 'playing' };
        });
      }),
    [subscribeToPlayback]
  );

  return playingLine;
}
