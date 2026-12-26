import { create } from 'zustand';
import { generateEmceeDetails } from '@/api/generateEmcee';
import { GENERATED_FIELD_LABELS } from '@/lib/generatedEmcee';
import { getErrorMessage } from '@/utils/handleApiError';
import { showErrorToast } from '@/utils/showErrorToast';
import { showInfoToast } from '@/utils/showInfoToast';
import { showSuccessToast } from '@/utils/showSuccessToast';

interface QueuedEmcee {
  id: string;
  alias: string;
}

/** The first emcee is being generated, the others wait. Kept in memory: a reload drops them. */
export const useGenerateEmcee = create<{ queue: QueuedEmcee[] }>(() => ({ queue: [] }));

async function generate({ id, alias }: QueuedEmcee) {
  try {
    const filled = await generateEmceeDetails(id);
    if (filled.length === 0) {
      showInfoToast(`${alias}: nothing certain enough was found`);
    } else {
      showSuccessToast(
        `${alias}: added ${filled.map((field) => GENERATED_FIELD_LABELS[field]).join(', ')}`
      );
    }
  } catch (error) {
    showErrorToast(`${alias}: ${getErrorMessage(error)}`);
  }
}

/** Generates the emcee's details after the ones already queued. */
export async function queueEmcee({ id, alias }: QueuedEmcee) {
  const { queue } = useGenerateEmcee.getState();
  if (queue.some((queued) => queued.id === id)) {
    return;
  }
  useGenerateEmcee.setState({ queue: [...queue, { id, alias }] });
  if (queue.length > 0) {
    return;
  }
  for (
    let next: QueuedEmcee | undefined = { id, alias };
    next;
    next = useGenerateEmcee.getState().queue[0]
  ) {
    await generate(next);
    useGenerateEmcee.setState((state) => ({ queue: state.queue.slice(1) }));
  }
}
