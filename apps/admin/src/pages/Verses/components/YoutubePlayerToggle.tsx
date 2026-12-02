import { Button } from '@mantine/core';
import { MdOndemandVideo, MdVideocamOff } from 'react-icons/md';
import { useBattleVersesYoutube } from '@/pages/Verses/context/BattleVersesYoutubeContext';

export function YoutubePlayerToggle() {
  const { hasVideo, isPlayerVisible, togglePlayer } = useBattleVersesYoutube();

  if (!hasVideo) {
    return null;
  }

  return (
    <Button
      size="xs"
      variant={isPlayerVisible ? 'light' : 'default'}
      leftSection={
        isPlayerVisible ? <MdVideocamOff size={14} /> : <MdOndemandVideo size={14} />
      }
      onClick={togglePlayer}
    >
      {isPlayerVisible ? 'Hide video' : 'Show video'}
    </Button>
  );
}
