import { Button } from '@mantine/core';
import type { Emcee } from '@/api/emcees';
import { blankFields } from '@/lib/generatedEmcee';
import { queueEmcee, useGenerateEmcee } from '../store/useGenerateEmcee';

/** The row action: looks the emcee up on the web and fills in their blank details. */
export function GenerateEmceeButton({ emcee }: { emcee: Emcee }) {
  const position = useGenerateEmcee(({ queue }) => queue.findIndex(({ id }) => id === emcee.id));
  const isComplete = blankFields(emcee).length === 0;

  if (position > 0) {
    return (
      <Button size="compact-xs" color="violet" variant="light" disabled>
        Queued
      </Button>
    );
  }

  return (
    <Button
      size="compact-xs"
      color="violet"
      loading={position === 0}
      aria-label={position === 0 ? 'Generating details' : undefined}
      disabled={isComplete}
      title={
        isComplete
          ? 'Every detail is already filled in'
          : 'Search the web for the missing names, descriptions and social links'
      }
      onClick={() => queueEmcee(emcee)}
    >
      Generate Details
    </Button>
  );
}
