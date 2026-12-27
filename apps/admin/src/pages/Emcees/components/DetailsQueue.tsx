import { useEffect, useState } from 'react';
import { MdInfoOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { Button } from '@mantine/core';
import { fetchEmcee } from '@/api/emcees';
import type { GenerateEmceeProgress } from '@/api/generateEmcee';
import { Elapsed } from '@/components/FloatingQueue/Elapsed';
import {
  FloatingQueue,
  QueueEntryActions,
  QueueEntryRow,
} from '@/components/FloatingQueue/FloatingQueue';
import classes from '@/components/FloatingQueue/FloatingQueue.module.css';
import { closePanel } from '@/components/FloatingQueue/useFloatingQueue';
import { GENERATED_FIELD_LABELS } from '@/lib/generatedEmcee';
import { handleApiError } from '@/utils/handleApiError';
import {
  addToQueue,
  clearFinished,
  removeFromQueue,
  retryFailed,
  startDetailsQueue,
  useDetailsQueue,
  type DetailsEntry,
} from '../store/useDetailsQueue';
import { useEmcee } from '../store/useEmcee';

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'a page';
  }
}

function progressLabel({ step, target }: GenerateEmceeProgress) {
  switch (step) {
    case 'starting':
      return 'Starting Claude';
    case 'searching':
      return target ? `Searching the web for “${target}”` : 'Searching the web';
    case 'reading':
      return `Reading ${hostOf(target ?? '')}`;
    default:
      return 'Saving the details';
  }
}

function EntryDetail({ entry }: { entry: DetailsEntry }) {
  switch (entry.status) {
    case 'running':
      return entry.onHold ? (
        <>{entry.onHold} Trying again every few seconds.</>
      ) : (
        <>
          {progressLabel(entry.progress ?? { step: 'starting' })} ·{' '}
          <Elapsed key={entry.startedAt} since={entry.startedAt ?? Date.now()} />
        </>
      );
    case 'waiting':
      return <>Waiting</>;
    case 'done':
      return entry.filled?.length ? (
        <>Added {entry.filled.map((field) => GENERATED_FIELD_LABELS[field]).join(', ')}</>
      ) : (
        <>Nothing certain enough was found, so nothing was changed</>
      );
    default:
      return (
        <>
          <span className={classes.failed}>Nothing was saved.</span> {entry.message}
        </>
      );
  }
}

/** Opens the emcee's form with what is stored now, on the Emcees page. */
function ReviewButton({ entry: { emceeId, alias } }: { entry: DetailsEntry }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const review = async () => {
    setLoading(true);
    try {
      const emcee = await fetchEmcee(emceeId);
      if (!emcee) {
        throw new Error('This emcee no longer exists.');
      }
      const { setUpdateEmceeFormValues, setDrawerType, setOpenDrawer } = useEmcee.getState();
      setUpdateEmceeFormValues(emcee);
      setDrawerType('update');
      setOpenDrawer(true);
      closePanel('details');
      navigate('/admin');
    } catch (error) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="compact-xs"
      color="cyan"
      aria-label={`Review ${alias}`}
      loading={loading}
      onClick={review}
    >
      Review
    </Button>
  );
}

/**
 * Works through the Generate Details queue and shows it. Mounted once, by the
 * layout, so the queue goes on from page to page.
 */
export function DetailsQueue() {
  const entries = useDetailsQueue((state) => state.entries);

  useEffect(() => startDetailsQueue(), []);

  if (entries.length === 0) {
    return null;
  }

  const running = entries.find(({ status }) => status === 'running');

  return (
    <FloatingQueue
      id="details"
      label="Details"
      title="Emcee details queue"
      entries={entries}
      renderEntry={(entry, position) => (
        <QueueEntryRow
          key={entry.emceeId}
          status={entry.status}
          position={position}
          name={entry.alias}
          detail={<EntryDetail entry={entry} />}
          doneIcon={entry.filled?.length ? undefined : <MdInfoOutline size={18} />}
          actions={
            entry.status === 'done' ? (
              <ReviewButton entry={entry} />
            ) : (
              <QueueEntryActions
                status={entry.status}
                name={entry.alias}
                canStop={entry.progress?.step !== 'saving'}
                onRemove={() => removeFromQueue(entry.emceeId)}
                onRetry={() => addToQueue({ id: entry.emceeId, alias: entry.alias })}
              />
            )
          }
        />
      )}
      announcement={running ? `Generating details of ${running.alias}. ` : ''}
      onRetryFailed={retryFailed}
      onClearFinished={clearFinished}
    />
  );
}
