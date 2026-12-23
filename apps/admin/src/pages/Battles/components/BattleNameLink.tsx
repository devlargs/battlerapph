import type { MouseEvent } from 'react';
import { extractYoutubeVideoId, youtubeWatchUrl } from '@battlerapph/utils';
import { Anchor } from '@mantine/core';
import { useVideoPlayer } from '@/store/useVideoPlayer';

type BattleNameLinkProps = {
  name: string;
  youtubeVideoUrls: string[];
  youtubeId?: string | null;
};

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** The battle's name; clicking it plays its first YouTube video in the floating player. */
export function BattleNameLink({ name, youtubeVideoUrls, youtubeId }: BattleNameLinkProps) {
  const play = useVideoPlayer((state) => state.play);
  const videoId =
    youtubeVideoUrls.map(extractYoutubeVideoId).find(Boolean) ?? extractYoutubeVideoId(youtubeId);

  if (!videoId) return <>{name}</>;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    play({ videoId, title: name });
  };

  return (
    <Anchor href={youtubeWatchUrl(videoId)} onClick={handleClick} size="sm">
      {name}
    </Anchor>
  );
}
