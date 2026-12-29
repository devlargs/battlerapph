import { useEffect } from 'react';
import { YoutubeFloater } from '@/components/YoutubeFloater/YoutubeFloater';
import { useYoutubePlayer, type SubscribeToPlayback } from '@/hooks/useYoutubePlayer';

type BattleVideoProps = {
  youtubeId: string;
  visible: boolean;
  onReady: (api: {
    seekTo: (seconds: number) => void;
    pause: () => void;
    resume: (seconds: number) => void;
    subscribeToPlayback: SubscribeToPlayback;
  }) => void;
  onHide: () => void;
};

/** The verse editor's battle video (IFrame API, so lines can seek it) in the shared window. */
export function BattleVideo({ youtubeId, visible, onReady, onHide }: BattleVideoProps) {
  const { containerId, isReady, seekTo, pause, resume, subscribeToPlayback } =
    useYoutubePlayer(youtubeId);

  useEffect(() => {
    if (isReady) onReady({ seekTo, pause, resume, subscribeToPlayback });
  }, [isReady, onReady, seekTo, pause, resume, subscribeToPlayback]);

  return (
    <YoutubeFloater
      title="Battle video"
      closeLabel="Hide video"
      onClose={onHide}
      hidden={!visible}
      bottomOffset={96}
      zIndex={250}
    >
      <div id={containerId} style={{ width: '100%', height: '100%' }} />
    </YoutubeFloater>
  );
}
