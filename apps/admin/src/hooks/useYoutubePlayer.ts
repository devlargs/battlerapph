import { useCallback, useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          videoId: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YtPlayer }) => void;
            onStateChange?: (event: { data: number; target: YtPlayer }) => void;
          };
        }
      ) => YtPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type YtPlayer = {
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  destroy: () => void;
};

export type YoutubePlayback = {
  time: number;
  isPlaying: boolean;
  /** True on the first report after playback starts or jumps to a line. */
  started: boolean;
};

export type SubscribeToPlayback = (callback: (playback: YoutubePlayback) => void) => () => void;

const PLAYBACK_REPORT_MS = 250;
const SEEK_TOLERANCE_SECONDS = 1.5;
const SEEK_SETTLE_MS = 3000;
const RESUME_TOLERANCE_SECONDS = 0.5;

let apiLoadPromise: Promise<void> | null = null;

function loadYoutubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (window.YT?.Player) {
    return Promise.resolve();
  }

  if (apiLoadPromise) {
    return apiLoadPromise;
  }

  apiLoadPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };

    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (existing) {
      const intervalId = window.setInterval(() => {
        if (window.YT?.Player) {
          window.clearInterval(intervalId);
          resolve();
        }
      }, 50);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.appendChild(script);
  });

  return apiLoadPromise;
}

export function useYoutubePlayer(videoId: string) {
  const containerIdRef = useRef(`yt-player-${Math.random().toString(36).slice(2)}`);
  const playerRef = useRef<YtPlayer | null>(null);
  const [isReady, setIsReady] = useState(false);
  const subscribersRef = useRef(new Set<(playback: YoutubePlayback) => void>());
  const isPlayingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const pendingSeekRef = useRef<{ seconds: number; until: number } | null>(null);
  const pausedAtRef = useRef<number | null>(null);

  const subscribeToPlayback = useCallback<SubscribeToPlayback>((callback) => {
    subscribersRef.current.add(callback);
    return () => {
      subscribersRef.current.delete(callback);
    };
  }, []);

  const reportPlayback = useCallback(() => {
    const player = playerRef.current;
    if (!isPlayingRef.current || typeof player?.getCurrentTime !== 'function') {
      return;
    }

    let time = player.getCurrentTime();
    const pendingSeek = pendingSeekRef.current;

    // Right after a seek the player can still report where it was before.
    if (pendingSeek && Date.now() < pendingSeek.until) {
      if (Math.abs(time - pendingSeek.seconds) > SEEK_TOLERANCE_SECONDS) {
        return;
      }
      if (time >= pendingSeek.seconds) {
        pendingSeekRef.current = null;
      }
      time = Math.max(time, pendingSeek.seconds);
    } else {
      pendingSeekRef.current = null;
    }

    const started = hasStartedRef.current;
    hasStartedRef.current = false;
    subscribersRef.current.forEach((callback) => callback({ time, isPlaying: true, started }));
  }, []);

  const setPlaying = useCallback(
    (playing: boolean) => {
      if (playing === isPlayingRef.current) {
        return;
      }

      isPlayingRef.current = playing;
      if (playing) {
        hasStartedRef.current = true;
        reportPlayback();
        return;
      }

      const time = playerRef.current?.getCurrentTime?.() ?? 0;
      pausedAtRef.current = time;
      subscribersRef.current.forEach((callback) =>
        callback({ time, isPlaying: false, started: false })
      );
    },
    [reportPlayback]
  );

  const seekTo = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player) {
      return;
    }

    const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    pendingSeekRef.current = { seconds: safeSeconds, until: Date.now() + SEEK_SETTLE_MS };
    hasStartedRef.current = true;
    player.seekTo(safeSeconds, true);
    player.playVideo();
  }, []);

  const pause = useCallback(() => {
    playerRef.current?.pauseVideo();
  }, []);

  /** Goes on from the pause, or from `seconds` if the video was moved or ended since. */
  const resume = useCallback(
    (seconds: number) => {
      const player = playerRef.current;
      const pausedAt = pausedAtRef.current;
      if (
        player &&
        pausedAt !== null &&
        Math.abs(player.getCurrentTime() - pausedAt) <= RESUME_TOLERANCE_SECONDS
      ) {
        player.playVideo();
        return;
      }
      seekTo(seconds);
    },
    [seekTo]
  );

  useEffect(() => {
    if (!videoId.trim()) {
      setIsReady(false);
      return;
    }

    let destroyed = false;
    const reportTimer = window.setInterval(reportPlayback, PLAYBACK_REPORT_MS);

    void loadYoutubeIframeApi().then(() => {
      if (destroyed || !window.YT?.Player) {
        return;
      }

      playerRef.current?.destroy();

      const player = new window.YT.Player(containerIdRef.current, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
        },
        events: {
          onReady: (event) => {
            if (destroyed) {
              return;
            }

            playerRef.current = event.target;
            setIsReady(true);
          },
          onStateChange: (event) => {
            const states = window.YT?.PlayerState;
            // Buffering is a pause in the picture, not in the playback.
            if (destroyed || !states || event.data === states.BUFFERING) {
              return;
            }

            setPlaying(event.data === states.PLAYING);
            if (event.data === states.ENDED) {
              pausedAtRef.current = null;
            }
          },
        },
      });

      playerRef.current = player as unknown as YtPlayer;
    });

    return () => {
      destroyed = true;
      window.clearInterval(reportTimer);
      setPlaying(false);
      pendingSeekRef.current = null;
      pausedAtRef.current = null;
      playerRef.current?.destroy();
      playerRef.current = null;
      setIsReady(false);
    };
  }, [reportPlayback, setPlaying, videoId]);

  return {
    containerId: containerIdRef.current,
    isReady,
    seekTo,
    pause,
    resume,
    subscribeToPlayback,
  };
}
