import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { FloatingYoutubePlayer } from '@/pages/Verses/components/FloatingYoutubePlayer';

type YoutubePlayerApi = {
  seekTo: (seconds: number) => void;
};

type BattleVersesYoutubeContextValue = {
  hasVideo: boolean;
  isPlayerVisible: boolean;
  showPlayer: () => void;
  hidePlayer: () => void;
  togglePlayer: () => void;
  seekTo: (seconds: number) => void;
};

const BattleVersesYoutubeContext = createContext<BattleVersesYoutubeContextValue>({
  hasVideo: false,
  isPlayerVisible: false,
  showPlayer: () => {},
  hidePlayer: () => {},
  togglePlayer: () => {},
  seekTo: () => {},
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
  const hasVideo = Boolean(youtubeId?.trim());

  const showPlayer = useCallback(() => {
    setIsPlayerVisible(true);
  }, []);

  const hidePlayer = useCallback(() => {
    setIsPlayerVisible(false);
  }, []);

  const togglePlayer = useCallback(() => {
    setIsPlayerVisible((current) => !current);
  }, []);

  const seekTo = useCallback(
    (seconds: number) => {
      setIsPlayerVisible(true);
      playerApi?.seekTo(seconds);
    },
    [playerApi],
  );

  const value = useMemo(
    () => ({
      hasVideo,
      isPlayerVisible,
      showPlayer,
      hidePlayer,
      togglePlayer,
      seekTo,
    }),
    [hasVideo, hidePlayer, isPlayerVisible, seekTo, showPlayer, togglePlayer],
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
