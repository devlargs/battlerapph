/* Hallmark · component: toolbar button + modal form · genre: utilitarian admin · theme: the console's Mantine theme
 * states: default · hover · focus · active · disabled · loading · error · success
 * (button and field states are Mantine's; loading is the running job, error the alert, success the notice)
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatTimestamp } from '@battlerapph/utils';
import { MdOutlineMic } from 'react-icons/md';
import { Alert, Button, Group, Loader, Modal, Stack, Text, TextInput } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { VerseRange } from '@/api/generateVerse';
import { Elapsed } from '@/components/FloatingQueue/Elapsed';
import { formatVerseGaps } from '@/lib/generatedVerse';
import { FAILURE_LABELS, STEP_LABELS } from '@/pages/Verses/lib/generate-verse-labels';
import { parseTimestampInput } from '@/pages/Verses/lib/verse-line-timestamp';
import { getLinesInRange, type EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import {
  startVerseRange,
  stopVerseRange,
  takeVerseRange,
  useVerseRanges,
  type VerseRangeJob,
} from '@/pages/Verses/store/useVerseRanges';

const TIME_HELP = 'Use minutes and seconds, like 17:56.';

const rangeLabel = ({ start, end }: VerseRange) =>
  `${formatTimestamp(start)} to ${end === null ? 'the end' : formatTimestamp(end)}`;

type RangeFormProps = {
  lines: EditableVerseLine[];
  failed: Extract<VerseRangeJob, { status: 'failed' }> | null;
  onSubmit: (range: VerseRange) => void;
};

function RangeForm({ lines, failed, onSubmit }: RangeFormProps) {
  const [start, setStart] = useState(() =>
    formatTimestamp(
      failed ? failed.range.start : lines.reduce((last, line) => Math.max(last, line.timestamp), 0)
    )
  );
  const [end, setEnd] = useState(() =>
    failed && failed.range.end !== null ? formatTimestamp(failed.range.end) : ''
  );
  const [showErrors, setShowErrors] = useState(false);

  const startTime = parseTimestampInput(start);
  const endTime = end.trim() ? parseTimestampInput(end) : null;
  const startError = startTime === null ? TIME_HELP : null;
  const endError =
    end.trim() && endTime === null
      ? TIME_HELP
      : startTime !== null && endTime !== null && endTime <= startTime
        ? 'The end must be after the start.'
        : null;
  const existing =
    startTime === null || endError
      ? 0
      : getLinesInRange(lines, { start: startTime, end: endTime }).length;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (startTime === null || endError) {
      setShowErrors(true);
      return;
    }
    onSubmit({ start: startTime, end: endTime });
  };

  return (
    <form onSubmit={submit} noValidate>
      <Stack gap="md">
        <Text size="sm">
          Transcribes this part of the video and replaces the lines in it. Lines outside the range
          stay as they are, and nothing is stored until you save.
        </Text>
        {failed && (
          <Alert color="red" title={FAILURE_LABELS[failed.failedAt]}>
            {failed.message}
          </Alert>
        )}
        <Group grow align="flex-start">
          <TextInput
            label="Start time"
            description="Minutes:seconds"
            data-autofocus
            value={start}
            error={showErrors && startError}
            onChange={(event) => setStart(event.currentTarget.value)}
          />
          <TextInput
            label="End time"
            description="Empty for the end"
            placeholder="End of video"
            value={end}
            error={showErrors && endError}
            onChange={(event) => setEnd(event.currentTarget.value)}
          />
        </Group>
        {existing > 0 && (
          <Alert color="orange">
            {existing === 1
              ? '1 line in this range will be replaced, with its'
              : `${existing} lines in this range will be replaced, with their`}{' '}
            speaker, round, highlights and references. Hidden lines count too. Undo brings them
            back.
          </Alert>
        )}
        <Group justify="flex-end">
          <Button type="submit" color="violet">
            {failed ? 'Try again' : 'Generate'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}

type GenerateVerseRangeProps = {
  battleId: string;
  youtubeId: string;
  emceeAliases: string[];
  lines: EditableVerseLine[];
  /**
   * Puts the lines, in time order, in place of those in the range, as one edit.
   * Returns how many lines were replaced.
   */
  onReplace: (lines: EditableVerseLine[], range: VerseRange) => number;
};

/** Transcribes a part of the battle's video into the open editor. */
export function GenerateVerseRange({
  battleId,
  youtubeId,
  emceeAliases,
  lines,
  onReplace,
}: GenerateVerseRangeProps) {
  const [opened, setOpened] = useState(false);
  const job = useVerseRanges((state) => state.jobs[battleId]);
  const running = job?.status === 'running' ? job : null;
  const failed = job?.status === 'failed' ? job : null;
  const isDone = job?.status === 'done';

  const onReplaceRef = useRef(onReplace);
  useEffect(() => {
    onReplaceRef.current = onReplace;
  });

  useEffect(() => {
    if (!isDone) {
      return undefined;
    }
    // Not in the effect itself: the editor applies its edits with flushSync.
    const timer = window.setTimeout(() => {
      const finished = takeVerseRange(battleId);
      if (!finished) {
        return;
      }
      const { verses, gaps, range } = finished;
      const replaced = onReplaceRef.current(
        // The editor numbers its lines itself; -1 marks a new one.
        verses.map((line) => ({ ...line, id: -1, roundNumber: line.roundNumber ?? null })),
        range
      );
      setOpened(false);
      notifications.show({
        title: `${verses.length} ${verses.length === 1 ? 'line' : 'lines'} added${
          replaced ? `, ${replaced} replaced` : ''
        }`,
        message: `From ${rangeLabel(range)}. Check them, then save.${
          gaps.length ? ` No lines from ${formatVerseGaps(gaps)}.` : ''
        }`,
        color: gaps.length ? 'orange' : 'green',
        autoClose: gaps.length ? false : 8000,
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [battleId, isDone]);

  return (
    <>
      <Button
        size="xs"
        color={failed ? 'red' : 'violet'}
        variant="light"
        leftSection={
          running ? <Loader size={12} color="violet" /> : <MdOutlineMic size={16} aria-hidden />
        }
        onClick={() => setOpened(true)}
      >
        {running ? (
          <>
            {STEP_LABELS[running.step]} ·&nbsp;
            <Elapsed key={running.step} since={running.stepStartedAt} />
          </>
        ) : failed ? (
          'Verse range failed'
        ) : (
          'Generate verse range'
        )}
      </Button>
      <Modal opened={opened} onClose={() => setOpened(false)} title="Generate verse range">
        {running ? (
          <Stack gap="md">
            <Text size="sm">
              {STEP_LABELS[running.step]}, {rangeLabel(running.range)}.
            </Text>
            <Text size="sm" c="dimmed">
              You can keep editing, but edits inside this range are replaced too. If you open
              another page, the lines are added when you come back. Reloading stops it.
            </Text>
            <Group justify="flex-end">
              <Button variant="default" onClick={() => stopVerseRange(battleId)}>
                Stop
              </Button>
            </Group>
          </Stack>
        ) : (
          <RangeForm
            lines={lines}
            failed={failed}
            onSubmit={(range) => {
              setOpened(false);
              void startVerseRange(battleId, youtubeId, emceeAliases, range);
            }}
          />
        )}
      </Modal>
    </>
  );
}
