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
        },
      ) => YtPlayer;
      PlayerState: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type YtPlayer = {
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
};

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

  const seekTo = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player) {
      return;
    }

    const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    player.seekTo(safeSeconds, true);
    player.playVideo();
  }, []);

  useEffect(() => {
    if (!videoId.trim()) {
      setIsReady(false);
      return;
    }

    let destroyed = false;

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
        },
      });

      playerRef.current = player as unknown as YtPlayer;
    });

    return () => {
      destroyed = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      setIsReady(false);
    };
  }, [videoId]);

  return {
    containerId: containerIdRef.current,
    isReady,
    seekTo,
  };
}
