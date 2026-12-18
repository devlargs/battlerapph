import { extractYoutubeVideoId, youtubeWatchUrl } from '@battlerapph/utils';
import { Anchor } from '@mantine/core';

type BattleNameLinkProps = {
  name: string;
  youtubeVideoUrls: string[];
  youtubeId?: string | null;
};

/** The battle's name, linking to its first YouTube video in a new tab. */
export function BattleNameLink({ name, youtubeVideoUrls, youtubeId }: BattleNameLinkProps) {
  const videoId =
    youtubeVideoUrls.map(extractYoutubeVideoId).find(Boolean) ?? extractYoutubeVideoId(youtubeId);

  if (!videoId) return <>{name}</>;

  return (
    <Anchor href={youtubeWatchUrl(videoId)} target="_blank" rel="noopener noreferrer" size="sm">
      {name}
    </Anchor>
  );
}
