import { useEffect } from 'react';
import { MdWarningAmber } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { Button, Text } from '@mantine/core';
import { Elapsed } from '@/components/FloatingQueue/Elapsed';
import {
  FloatingQueue,
  QueueEntryActions,
  QueueEntryRow,
} from '@/components/FloatingQueue/FloatingQueue';
import classes from '@/components/FloatingQueue/FloatingQueue.module.css';
import { closePanel } from '@/components/FloatingQueue/useFloatingQueue';
import { formatVerseGaps } from '@/lib/generatedVerse';
import { FAILURE_LABELS, STEP_LABELS } from '../lib/generate-verse-labels';
import {
  addToQueue,
  clearFinished,
  isActive,
  removeFromQueue,
  retryFailed,
  startTranscriptionQueue,
  tryNow,
  useTranscriptionQueue,
  type QueueEntry,
} from '../store/useTranscriptionQueue';

const lines = (count = 0) => `${count} ${count === 1 ? 'line' : 'lines'}`;

function EntryDetail({ entry }: { entry: QueueEntry }) {
  switch (entry.status) {
    case 'running':
      return entry.onHold ? (
        <>{entry.onHold} Trying again every few seconds.</>
      ) : (
        <>
          {STEP_LABELS[entry.step ?? 'downloading']} ·{' '}
          <Elapsed key={entry.step} since={entry.stepStartedAt ?? Date.now()} />
        </>
      );
    case 'waiting':
      return <>Waiting</>;
    case 'done':
      return (
        <>
          {lines(entry.lineCount)} saved as a draft
          {entry.gaps?.length ? (
            <>
              . <span className={classes.gaps}>No lines from {formatVerseGaps(entry.gaps)}.</span>{' '}
              If something is said there, use Generate verse range in the editor.
            </>
          ) : null}
        </>
      );
    default:
      return (
        <>
          <span className={classes.failed}>{FAILURE_LABELS[entry.failedAt ?? 'start']}.</span>{' '}
          {entry.message}
        </>
      );
  }
}

function EntryActions({ entry }: { entry: QueueEntry }) {
  const navigate = useNavigate();
  const { battleId, battleName, status } = entry;

  if (status === 'done') {
    return (
      <Button
        size="compact-xs"
        color="cyan"
        aria-label={`Edit verses of ${battleName}`}
        onClick={() => {
          closePanel('transcription');
          navigate(`/admin/battles/${battleId}/verses`);
        }}
      >
        Edit verses
      </Button>
    );
  }
  return (
    <QueueEntryActions
      status={status}
      name={battleName}
      canStop={entry.step !== 'saving'}
      onRemove={() => removeFromQueue(battleId)}
      onRetry={() => addToQueue({ id: battleId, name: battleName })}
    />
  );
}

const timeOf = (time: number) =>
  new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function PauseNotice({ until }: { until: number }) {
  return (
    <>
      <Text size="xs">
        YouTube is refusing downloads for now, usually after many in a row. The queue tries again by
        itself at <span className={classes.time}>{timeOf(until)}</span>.
      </Text>
      <Button size="compact-xs" variant="default" onClick={tryNow}>
        Try now
      </Button>
    </>
  );
}

/**
 * Works through the Generate Verse queue and shows it. Mounted once, by the
 * layout, so the queue goes on from page to page.
 */
export function TranscriptionQueue() {
  const entries = useTranscriptionQueue((state) => state.entries);
  const pause = useTranscriptionQueue((state) => state.pause);

  useEffect(() => startTranscriptionQueue(), []);

  if (entries.length === 0) {
    return null;
  }

  const running = entries.find(({ status }) => status === 'running');
  const paused = entries.some(isActive) && !running ? pause : null;

  return (
    <FloatingQueue
      id="transcription"
      label="Queue"
      title="Transcription queue"
      entries={entries}
      renderEntry={(entry, position) => (
        <QueueEntryRow
          key={entry.battleId}
          status={entry.status}
          position={position}
          name={entry.battleName}
          detail={<EntryDetail entry={entry} />}
          doneIcon={
            entry.gaps?.length ? <MdWarningAmber size={18} className={classes.gaps} /> : undefined
          }
          actions={<EntryActions entry={entry} />}
        />
      )}
      announcement={
        (running ? `Transcribing ${running.battleName}. ` : '') +
        (paused ? `Paused until ${timeOf(paused.until)}, YouTube is refusing downloads. ` : '')
      }
      notice={paused && <PauseNotice until={paused.until} />}
      onRetryFailed={retryFailed}
      onClearFinished={clearFinished}
    />
  );
}
