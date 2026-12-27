import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import type { SubscribeToPlayback } from '@/hooks/useYoutubePlayer';
import { FloatingYoutubePlayer } from '@/pages/Verses/components/FloatingYoutubePlayer';
import { useOptionalBattleVersesEditorHistory } from '@/pages/Verses/context/BattleVersesEditorHistoryContext';

type YoutubePlayerApi = {
  seekTo: (seconds: number) => void;
  pause: () => void;
  resume: (seconds: number) => void;
  subscribeToPlayback: SubscribeToPlayback;
};

type BattleVersesYoutubeContextValue = {
  hasVideo: boolean;
  isPlayerVisible: boolean;
  showPlayer: () => void;
  hidePlayer: () => void;
  togglePlayer: () => void;
  setPlayerVisible: (visible: boolean, options?: { recordHistory?: boolean }) => void;
  seekTo: (seconds: number) => void;
  pause: () => void;
  resume: (seconds: number) => void;
  subscribeToPlayback: SubscribeToPlayback;
};

const unsubscribed = () => {};

const BattleVersesYoutubeContext = createContext<BattleVersesYoutubeContextValue>({
  hasVideo: false,
  isPlayerVisible: false,
  showPlayer: () => {},
  hidePlayer: () => {},
  togglePlayer: () => {},
  setPlayerVisible: () => {},
  seekTo: () => {},
  pause: () => {},
  resume: () => {},
  subscribeToPlayback: () => unsubscribed,
});

export function BattleVersesYoutubeProvider({
  youtubeId,
  children,
}: {
  youtubeId?: string | null;
  children: ReactNode;
}) {
  const [playerApi, setPlayerApi] = useState<YoutubePlayerApi | null>(null);
  const [isPlayerVisible, setIsPlayerVisible] = useState(true);
  const history = useOptionalBattleVersesEditorHistory();
  const hasVideo = Boolean(youtubeId?.trim());

  const showPlayer = useCallback(() => {
    let changed = false;

    flushSync(() => {
      setIsPlayerVisible((current) => {
        if (current) {
          return current;
        }

        changed = true;
        return true;
      });
    });

    if (changed) {
      history?.commitHistory('ui.toggleVideo');
    }
  }, [history]);

  const hidePlayer = useCallback(() => {
    let changed = false;

    flushSync(() => {
      setIsPlayerVisible((current) => {
        if (!current) {
          return current;
        }

        changed = true;
        return false;
      });
    });

    if (changed) {
      history?.commitHistory('ui.toggleVideo');
    }
  }, [history]);

  const togglePlayer = useCallback(() => {
    flushSync(() => {
      setIsPlayerVisible((current) => !current);
    });
    history?.commitHistory('ui.toggleVideo');
  }, [history]);

  const setPlayerVisible = useCallback(
    (visible: boolean, options?: { recordHistory?: boolean }) => {
      let changed = false;

      flushSync(() => {
        setIsPlayerVisible((current) => {
          if (current === visible) {
            return current;
          }

          changed = true;
          return visible;
        });
      });

      if (changed && options?.recordHistory !== false) {
        history?.commitHistory('ui.toggleVideo');
      }
    },
    [history]
  );

  const seekTo = useCallback(
    (seconds: number) => {
      setIsPlayerVisible(true);
      playerApi?.seekTo(seconds);
    },
    [playerApi]
  );

  const pause = useCallback(() => playerApi?.pause(), [playerApi]);

  const resume = useCallback(
    (seconds: number) => {
      setIsPlayerVisible(true);
      playerApi?.resume(seconds);
    },
    [playerApi]
  );

  const subscribeToPlayback = useCallback<SubscribeToPlayback>(
    (callback) => playerApi?.subscribeToPlayback(callback) ?? unsubscribed,
    [playerApi]
  );

  const value = useMemo(
    () => ({
      hasVideo,
      isPlayerVisible,
      showPlayer,
      hidePlayer,
      togglePlayer,
      setPlayerVisible,
      seekTo,
      pause,
      resume,
      subscribeToPlayback,
    }),
    [
      hasVideo,
      hidePlayer,
      isPlayerVisible,
      pause,
      resume,
      seekTo,
      setPlayerVisible,
      showPlayer,
      subscribeToPlayback,
      togglePlayer,
    ]
  );

  return (
    <BattleVersesYoutubeContext.Provider value={value}>
      {children}
      {hasVideo && youtubeId ? (
        <FloatingYoutubePlayer
          youtubeId={youtubeId}
          visible={isPlayerVisible}
          onReady={setPlayerApi}
          onHide={hidePlayer}
        />
      ) : null}
    </BattleVersesYoutubeContext.Provider>
  );
}

export function useBattleVersesYoutube() {
  return useContext(BattleVersesYoutubeContext);
}
