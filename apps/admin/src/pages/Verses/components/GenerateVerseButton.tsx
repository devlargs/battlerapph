import { Button, Loader } from '@mantine/core';
import {
  addToQueue,
  isActive,
  setQueuePanelOpen,
  useTranscriptionQueue,
} from '../store/useTranscriptionQueue';

/** The row action: queues the battle, then shows where it is and opens the queue. */
export function GenerateVerseButton({ battle }: { battle: { id: string; name: string } }) {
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
        onClick={() => setQueuePanelOpen(true)}
      >
        {status === 'running' ? 'Generating' : 'Queued'}
      </Button>
    );
  }

  return (
    <Button size="compact-xs" color="violet" onClick={() => addToQueue(battle)}>
      {queueActive ? 'Add to queue' : 'Generate Verse'}
    </Button>
  );
}
