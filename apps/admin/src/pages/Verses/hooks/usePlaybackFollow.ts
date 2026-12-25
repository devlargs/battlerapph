import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { SubscribeToPlayback, YoutubePlayback } from '@/hooks/useYoutubePlayer';
import { getPlayingLineIndex } from '@/pages/Verses/lib/playing-line';

type UsePlaybackFollowOptions = {
  subscribeToPlayback: SubscribeToPlayback;
  lines: { id: number; timestamp: number }[];
  selectedLineIds: Set<number>;
  /** The admin is acting on the selection, so it must not move now. */
  isWaiting: () => boolean;
  /** The admin is typing, so the list must not scroll now. */
  isTyping: () => boolean;
  isLineInView: (lineId: number) => boolean;
  onFollow: (lineId: number) => void;
  onScrollToLine: (lineIndex: number) => void;
};

const isOnlyLine = (selectedLineIds: Set<number>, lineId: number | null) =>
  lineId !== null && selectedLineIds.size === 1 && selectedLineIds.has(lineId);

/**
 * Moves the line selection along with the playing video. The selection belongs
 * to the video while it is empty or is the one line the video selected last;
 * anything else was picked by the admin and stays.
 */
export function usePlaybackFollow(options: UsePlaybackFollowOptions) {
  const { subscribeToPlayback } = options;
  const optionsRef = useRef(options);
  const followedLineIdRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const needsScrollRef = useRef(false);

  useLayoutEffect(() => {
    optionsRef.current = options;
  });

  const adoptSelection = useCallback((lineIds: number[]) => {
    if (lineIds.length <= 1) {
      followedLineIdRef.current = lineIds[0] ?? null;
    }
  }, []);

  const remapFollowedLine = useCallback((idMap: Map<number, number>) => {
    if (followedLineIdRef.current !== null) {
      followedLineIdRef.current = idMap.get(followedLineIdRef.current) ?? null;
    }
  }, []);

  /** Whether picking `nextLineId` should replace the line the playing video selected. */
  const isFollowedSelection = useCallback(
    (selectedLineIds: Set<number>, nextLineId: number) =>
      isPlayingRef.current &&
      nextLineId !== followedLineIdRef.current &&
      isOnlyLine(selectedLineIds, followedLineIdRef.current),
    []
  );

  useEffect(() => {
    const handlePlayback = ({ time, isPlaying, started }: YoutubePlayback) => {
      const current = optionsRef.current;
      isPlayingRef.current = isPlaying;
      if (!isPlaying) {
        return;
      }

      if (started) {
        adoptSelection([...current.selectedLineIds]);
        needsScrollRef.current = true;
      }

      const lineIndex = getPlayingLineIndex(current.lines, time);
      const line = current.lines[lineIndex];
      if (!line) {
        return;
      }

      const previousLineId = followedLineIdRef.current;
      const isOwnSelection =
        current.selectedLineIds.size > 0 && !isOnlyLine(current.selectedLineIds, previousLineId);

      if (isOwnSelection || current.isWaiting()) {
        if (line.id !== previousLineId) {
          needsScrollRef.current = true;
        }
        return;
      }

      if (line.id !== previousLineId) {
        if (previousLineId === null || current.isLineInView(previousLineId)) {
          needsScrollRef.current = true;
        }
        followedLineIdRef.current = line.id;
        current.onFollow(line.id);
      }

      if (needsScrollRef.current && !current.isTyping()) {
        needsScrollRef.current = false;
        current.onScrollToLine(lineIndex);
      }
    };

    const unsubscribe = subscribeToPlayback(handlePlayback);
    return () => {
      unsubscribe();
      isPlayingRef.current = false;
    };
  }, [adoptSelection, subscribeToPlayback]);

  return { adoptSelection, remapFollowedLine, isFollowedSelection };
}
