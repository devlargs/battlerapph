/* Hallmark · component: floating button + queue panel · genre: utilitarian admin · theme: the console's Mantine theme
 * states: default · hover · focus · active · disabled · loading · error · success
 * (button states are Mantine's; loading, error and success are the running, failed and done entries)
 */
import { useEffect, useState } from 'react';
import { formatTimestamp } from '@battlerapph/utils';
import { MdCheck, MdClose, MdErrorOutline, MdPause, MdWarningAmber } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import {
  ActionIcon,
  Button,
  CloseButton,
  Group,
  Loader,
  Popover,
  ScrollArea,
  Text,
  VisuallyHidden,
} from '@mantine/core';
import { formatVerseGaps } from '@/lib/generatedVerse';
import { useVideoPlayer } from '@/store/useVideoPlayer';
import { FAILURE_LABELS, STEP_LABELS } from '../lib/generate-verse-labels';
import {
  addToQueue,
  clearFinished,
  isActive,
  removeFromQueue,
  retryFailed,
  setQueuePanelOpen,
  startTranscriptionQueue,
  tryNow,
  useTranscriptionQueue,
  type QueueEntry,
} from '../store/useTranscriptionQueue';
import classes from './TranscriptionQueue.module.css';

/** What is going on first, then what needs attention, then what is finished. */
const ORDER: QueueEntry['status'][] = ['running', 'waiting', 'failed', 'done'];

const lines = (count = 0) => `${count} ${count === 1 ? 'line' : 'lines'}`;

/** Time since `since`, ticking. */
export function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className={classes.elapsed}>{formatTimestamp((now - since) / 1000)}</span>;
}

function EntryState({ entry, position }: { entry: QueueEntry; position: number }) {
  switch (entry.status) {
    case 'running':
      return <Loader size={16} color="violet" />;
    case 'waiting':
      return <>{position}</>;
    case 'done':
      return entry.gaps?.length ? (
        <MdWarningAmber size={18} className={classes.gaps} />
      ) : (
        <MdCheck size={18} className={classes.done} />
      );
    default:
      return <MdErrorOutline size={18} className={classes.failed} />;
  }
}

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

  if (status === 'running') {
    return (
      <Button
        size="compact-xs"
        variant="default"
        aria-label={`Stop ${battleName}`}
        disabled={entry.step === 'saving'}
        onClick={() => removeFromQueue(battleId)}
      >
        Stop
      </Button>
    );
  }
  if (status === 'done') {
    return (
      <Button
        size="compact-xs"
        color="cyan"
        aria-label={`Edit verses of ${battleName}`}
        onClick={() => {
          setQueuePanelOpen(false);
          navigate(`/admin/battles/${battleId}/verses`);
        }}
      >
        Edit verses
      </Button>
    );
  }
  return (
    <Group gap={4} wrap="nowrap">
      {status === 'failed' && (
        <Button
          size="compact-xs"
          variant="default"
          aria-label={`Retry ${battleName}`}
          onClick={() => addToQueue({ id: battleId, name: battleName })}
        >
          Retry
        </Button>
      )}
      <ActionIcon
        size="sm"
        variant="subtle"
        color="gray"
        aria-label={`Remove ${battleName} from the queue`}
        onClick={() => removeFromQueue(battleId)}
      >
        <MdClose size={16} />
      </ActionIcon>
    </Group>
  );
}

const timeOf = (time: number) =>
  new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

function PauseNotice({ until }: { until: number }) {
  return (
    <div className={classes.pause}>
      <Text size="xs">
        YouTube is refusing downloads for now, usually after many in a row. The queue tries again by
        itself at <span className={classes.time}>{timeOf(until)}</span>.
      </Text>
      <Button size="compact-xs" variant="default" onClick={tryNow}>
        Try now
      </Button>
    </div>
  );
}

/**
 * Works through the Generate Verse queue and shows it: a floating button with
 * what is left and the panel it opens. Mounted once, by the layout, so the
 * queue goes on from page to page.
 */
export function TranscriptionQueue() {
  const entries = useTranscriptionQueue((state) => state.entries);
  const pause = useTranscriptionQueue((state) => state.pause);
  const panelOpen = useTranscriptionQueue((state) => state.panelOpen);
  const videoOpen = useVideoPlayer((state) => Boolean(state.video));

  useEffect(() => startTranscriptionQueue(), []);

  // The next queue starts with its panel closed.
  const isEmpty = entries.length === 0;
  useEffect(() => {
    if (isEmpty) {
      setQueuePanelOpen(false);
    }
  }, [isEmpty]);

  if (isEmpty) {
    return null;
  }

  const left = entries.filter(isActive).length;
  const failed = entries.filter(({ status }) => status === 'failed').length;
  const done = entries.length - left - failed;
  const running = entries.find(({ status }) => status === 'running');
  const paused = left > 0 && !running ? pause : null;
  const summary = [left && `${left} left`, failed && `${failed} failed`, done && `${done} done`]
    .filter(Boolean)
    .join(' · ');
  const ordered = ORDER.flatMap((status) => entries.filter((entry) => entry.status === status));
  const waitingIds = entries
    .filter(({ status }) => status === 'waiting')
    .map(({ battleId }) => battleId);

  return (
    <>
      <VisuallyHidden role="status">
        {running ? `Transcribing ${running.battleName}. ` : ''}
        {paused ? `Paused until ${timeOf(paused.until)}, YouTube is refusing downloads. ` : ''}
        {summary}
      </VisuallyHidden>
      <Popover
        opened={panelOpen}
        onChange={setQueuePanelOpen}
        position="top-end"
        width="min(400px, calc(100vw - 32px))"
        shadow="md"
        zIndex={199}
        closeOnClickOutside={false}
      >
        <Popover.Target>
          <Button
            className={`${classes.launcher} ${videoOpen ? classes.aboveVideo : ''}`}
            radius="xl"
            color={!left && failed ? 'red' : 'violet'}
            leftSection={
              paused ? (
                <MdPause size={18} />
              ) : left ? (
                <Loader size={14} color="white" />
              ) : failed ? (
                <MdErrorOutline size={18} />
              ) : (
                <MdCheck size={18} />
              )
            }
            onClick={() => setQueuePanelOpen(!panelOpen)}
          >
            {paused ? 'Paused' : 'Queue'} ·{' '}
            {left ? `${left} left` : failed ? `${failed} failed` : `${done} done`}
          </Button>
        </Popover.Target>
        <Popover.Dropdown p={0} aria-label="Transcription queue">
          <Group justify="space-between" wrap="nowrap" px="md" py="sm">
            <div>
              <Text fw={600} size="sm">
                Transcription queue
              </Text>
              <Text size="xs" c="dimmed">
                {summary}
              </Text>
            </div>
            <CloseButton aria-label="Close the queue" onClick={() => setQueuePanelOpen(false)} />
          </Group>

          {paused && <PauseNotice until={paused.until} />}

          <ScrollArea.Autosize mah="min(420px, 50vh)" type="auto" scrollbarSize={8}>
            <ul className={classes.list}>
              {ordered.map((entry) => (
                <li key={entry.battleId} className={classes.entry}>
                  <span className={classes.state}>
                    <EntryState entry={entry} position={waitingIds.indexOf(entry.battleId) + 1} />
                  </span>
                  <div>
                    <Text size="sm" className={classes.detail}>
                      {entry.battleName}
                    </Text>
                    <Text size="xs" c="dimmed" component="div" className={classes.detail}>
                      <EntryDetail entry={entry} />
                    </Text>
                  </div>
                  <EntryActions entry={entry} />
                </li>
              ))}
            </ul>
          </ScrollArea.Autosize>

          <Group justify="flex-end" gap="xs" px="md" py="sm" className={classes.footer}>
            {left > 0 && (
              <Text size="xs" c="dimmed" w="100%">
                Keep a console tab and the dev server open.
              </Text>
            )}
            {failed > 1 && (
              <Button size="compact-xs" variant="default" onClick={retryFailed}>
                Retry failed
              </Button>
            )}
            {failed + done > 0 && (
              <Button size="compact-xs" variant="default" onClick={clearFinished}>
                Clear finished
              </Button>
            )}
          </Group>
        </Popover.Dropdown>
      </Popover>
    </>
  );
}
