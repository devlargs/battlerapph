import { Button, Loader } from '@mantine/core';
import { openPanel } from '@/components/FloatingQueue/useFloatingQueue';
import { addToQueue, isActive, useTranscriptionQueue } from '../store/useTranscriptionQueue';

/**
 * The row action: queues the battle, then shows where it is and opens the queue.
 * Disabled while the battle has no YouTube video, since there is nothing to transcribe.
 */
export function GenerateVerseButton({
  battle,
}: {
  battle: { id: string; name: string; youtubeId: string | null };
}) {
  const status = useTranscriptionQueue(
    ({ entries }) => entries.find(({ battleId }) => battleId === battle.id)?.status
  );
  const queueActive = useTranscriptionQueue(({ entries }) => entries.some(isActive));

  if (status === 'running' || status === 'waiting') {
    return (
      <Button
        size="compact-xs"
        color="violet"
        variant="light"
        title="Show the queue"
        leftSection={status === 'running' ? <Loader size={10} color="violet" /> : undefined}
        onClick={() => openPanel('transcription')}
      >
        {status === 'running' ? 'Generating' : 'Queued'}
      </Button>
    );
  }

  return (
    <Button
      size="compact-xs"
      color="violet"
      variant="light"
      disabled={!battle.youtubeId}
      title={battle.youtubeId ? undefined : 'No YouTube video yet'}
      onClick={() => addToQueue(battle)}
    >
      {queueActive ? 'Add to queue' : 'Generate Verse'}
    </Button>
  );
}
