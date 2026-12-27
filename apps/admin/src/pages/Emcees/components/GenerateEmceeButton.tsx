import { Button, Loader } from '@mantine/core';
import type { Emcee } from '@/api/emcees';
import { openPanel } from '@/components/FloatingQueue/useFloatingQueue';
import { blankFields } from '@/lib/generatedEmcee';
import { addToQueue, isActive, useDetailsQueue } from '../store/useDetailsQueue';

/**
 * The row action: queues the emcee to be looked up on the web, then shows where
 * it is and opens the queue. Disabled while no detail is missing.
 */
export function GenerateEmceeButton({ emcee }: { emcee: Emcee }) {
  const status = useDetailsQueue(
    ({ entries }) => entries.find(({ emceeId }) => emceeId === emcee.id)?.status
  );
  const queueActive = useDetailsQueue(({ entries }) => entries.some(isActive));

  if (status === 'running' || status === 'waiting') {
    return (
      <Button
        size="compact-xs"
        color="violet"
        variant="light"
        title="Show the queue"
        leftSection={status === 'running' ? <Loader size={10} color="violet" /> : undefined}
        onClick={() => openPanel('details')}
      >
        {status === 'running' ? 'Generating' : 'Queued'}
      </Button>
    );
  }

  const isComplete = blankFields(emcee).length === 0;
  return (
    <Button
      size="compact-xs"
      color="violet"
      disabled={isComplete}
      title={
        isComplete
          ? 'Every detail is already filled in'
          : 'Search the web for the missing names, descriptions and social links'
      }
      onClick={() => addToQueue(emcee)}
    >
      {queueActive ? 'Add to queue' : 'Generate Details'}
    </Button>
  );
}
