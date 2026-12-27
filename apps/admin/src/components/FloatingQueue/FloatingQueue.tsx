/* Hallmark · component: floating button + queue panel · genre: utilitarian admin · theme: the console's Mantine theme
 * states: default · hover · focus · active · disabled · loading · error · success
 * (button states are Mantine's; loading, error and success are the running, failed and done entries)
 */
import { useEffect, type ReactNode } from 'react';
import { MdCheck, MdClose, MdErrorOutline, MdPause } from 'react-icons/md';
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
import { useVideoPlayer } from '@/store/useVideoPlayer';
import { closePanel, openPanel, useFloatingQueue, type FloatingQueueId } from './useFloatingQueue';
import classes from './FloatingQueue.module.css';

export type QueueStatus = 'waiting' | 'running' | 'done' | 'failed';

/** What is going on first, then what needs attention, then what is finished. */
const ORDER: QueueStatus[] = ['running', 'waiting', 'failed', 'done'];

/** The corner of the page where the queues' buttons sit next to each other. */
export function FloatingQueueDock({ children }: { children: ReactNode }) {
  const videoOpen = useVideoPlayer((state) => Boolean(state.video));
  return <div className={`${classes.dock} ${videoOpen ? classes.aboveVideo : ''}`}>{children}</div>;
}

export function QueueEntryRow({
  status,
  position,
  name,
  detail,
  doneIcon = <MdCheck size={18} className={classes.done} />,
  actions,
}: {
  status: QueueStatus;
  /** The place among the waiting entries, from 1. */
  position: number;
  name: string;
  detail: ReactNode;
  doneIcon?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <li className={classes.entry}>
      <span className={classes.state}>
        {status === 'running' && <Loader size={16} color="violet" />}
        {status === 'waiting' && position}
        {status === 'failed' && <MdErrorOutline size={18} className={classes.failed} />}
        {status === 'done' && doneIcon}
      </span>
      <div>
        <Text size="sm" className={classes.detail}>
          {name}
        </Text>
        <Text size="xs" c="dimmed" component="div" className={classes.detail}>
          {detail}
        </Text>
      </div>
      {actions}
    </li>
  );
}

/** The actions of an entry that is not done: stop it, or remove it and perhaps retry it. */
export function QueueEntryActions({
  status,
  name,
  canStop,
  onRemove,
  onRetry,
}: {
  status: Exclude<QueueStatus, 'done'>;
  name: string;
  canStop: boolean;
  onRemove: () => void;
  onRetry: () => void;
}) {
  if (status === 'running') {
    return (
      <Button
        size="compact-xs"
        variant="default"
        aria-label={`Stop ${name}`}
        disabled={!canStop}
        onClick={onRemove}
      >
        Stop
      </Button>
    );
  }
  return (
    <Group gap={4} wrap="nowrap">
      {status === 'failed' && (
        <Button size="compact-xs" variant="default" aria-label={`Retry ${name}`} onClick={onRetry}>
          Retry
        </Button>
      )}
      <ActionIcon
        size="sm"
        variant="subtle"
        color="gray"
        aria-label={`Remove ${name} from the queue`}
        onClick={onRemove}
      >
        <MdClose size={16} />
      </ActionIcon>
    </Group>
  );
}

/** A queue's floating button with what is left, and the panel it opens. Rendered while it has entries. */
export function FloatingQueue<T extends { status: QueueStatus }>({
  id,
  label,
  title,
  entries,
  renderEntry,
  announcement,
  notice,
  onRetryFailed,
  onClearFinished,
}: {
  id: FloatingQueueId;
  /** Starts the button's text. */
  label: string;
  title: string;
  entries: T[];
  /** `position` is the entry's place among the waiting ones, from 1. */
  renderEntry: (entry: T, position: number) => ReactNode;
  /** What is going on, for screen readers. */
  announcement: string;
  /** Why the queue is paused. Without it, the queue is not paused. */
  notice?: ReactNode;
  onRetryFailed: () => void;
  onClearFinished: () => void;
}) {
  const panelOpen = useFloatingQueue((state) => state.open === id);

  // The next queue starts with its panel closed.
  useEffect(() => () => closePanel(id), [id]);

  const byStatus = (status: QueueStatus) => entries.filter((entry) => entry.status === status);
  const waiting = byStatus('waiting');
  const failed = byStatus('failed').length;
  const done = byStatus('done').length;
  const left = entries.length - failed - done;
  const summary = [left && `${left} left`, failed && `${failed} failed`, done && `${done} done`]
    .filter(Boolean)
    .join(' · ');
  const icon = notice ? (
    <MdPause size={18} />
  ) : left ? (
    <Loader size={14} color="white" />
  ) : failed ? (
    <MdErrorOutline size={18} />
  ) : (
    <MdCheck size={18} />
  );

  return (
    <>
      <VisuallyHidden role="status">
        {announcement}
        {summary}
      </VisuallyHidden>
      <Popover
        opened={panelOpen}
        onChange={(opened) => (opened ? openPanel(id) : closePanel(id))}
        position="top-end"
        width="min(400px, calc(100vw - 32px))"
        shadow="md"
        zIndex={199}
        closeOnClickOutside={false}
      >
        <Popover.Target>
          <Button
            className={classes.launcher}
            radius="xl"
            color={!left && failed ? 'red' : 'violet'}
            leftSection={icon}
            onClick={() => (panelOpen ? closePanel(id) : openPanel(id))}
          >
            {notice ? 'Paused' : label} ·{' '}
            {left ? `${left} left` : failed ? `${failed} failed` : `${done} done`}
          </Button>
        </Popover.Target>
        <Popover.Dropdown p={0} aria-label={title}>
          <Group justify="space-between" wrap="nowrap" px="md" py="sm">
            <div>
              <Text fw={600} size="sm">
                {title}
              </Text>
              <Text size="xs" c="dimmed">
                {summary}
              </Text>
            </div>
            <CloseButton aria-label="Close the queue" onClick={() => closePanel(id)} />
          </Group>

          {notice && <div className={classes.pause}>{notice}</div>}

          <ScrollArea.Autosize mah="min(420px, 50vh)" type="auto" scrollbarSize={8}>
            <ul className={classes.list}>
              {ORDER.flatMap(byStatus).map((entry) =>
                renderEntry(entry, waiting.indexOf(entry) + 1)
              )}
            </ul>
          </ScrollArea.Autosize>

          <Group justify="flex-end" gap="xs" px="md" py="sm" className={classes.footer}>
            {left > 0 && (
              <Text size="xs" c="dimmed" w="100%">
                Keep a console tab and the dev server open.
              </Text>
            )}
            {failed > 1 && (
              <Button size="compact-xs" variant="default" onClick={onRetryFailed}>
                Retry failed
              </Button>
            )}
            {failed + done > 0 && (
              <Button size="compact-xs" variant="default" onClick={onClearFinished}>
                Clear finished
              </Button>
            )}
          </Group>
        </Popover.Dropdown>
      </Popover>
    </>
  );
}
