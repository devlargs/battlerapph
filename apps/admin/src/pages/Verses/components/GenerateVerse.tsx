/* Hallmark · component: action button + progress modal · genre: utilitarian admin · theme: the console's Mantine theme
 * states: default · hover · focus · active · disabled · loading · error · success
 * (button states are Mantine's; loading, error and success are the modal's running, failed and done views)
 */
import { useEffect, useState } from 'react';
import { formatTimestamp } from '@battlerapph/utils';
import { MdCheck, MdErrorOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Group, Modal, Stack, Stepper, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import type { GenerateVerseFailure, GenerateVerseStep } from '@/api/generateVerse';
import { useGenerateVerse, type GenerateVerseRun } from '../store/useGenerateVerse';
import classes from './GenerateVerse.module.css';

const STEPS: { step: GenerateVerseStep; label: string; description: string }[] = [
  {
    step: 'downloading',
    label: 'Download audio',
    description: "From the battle's YouTube video",
  },
  {
    step: 'transcribing',
    label: 'Transcribe',
    description: 'With Whisper, on this machine',
  },
  {
    step: 'saving',
    label: 'Save lines',
    description: 'As a draft: speaker Unassigned, no round',
  },
];

const FAILURE_TITLES: Record<GenerateVerseFailure, string> = {
  start: 'Could not start',
  downloading: 'The audio download failed',
  transcribing: 'The transcription failed',
  saving: 'The lines could not be saved',
};

/** Seconds since `since`, ticking while `running`. */
function useElapsedSeconds(since: number, running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) {
      return undefined;
    }
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [since, running]);
  return Math.max(0, (now - since) / 1000);
}

interface GenerateVerseProgressProps {
  run: GenerateVerseRun | null;
  onStop: () => void;
  onClose: () => void;
  onEdit: (battleId: string) => void;
}

/** The progress view: the step in progress, then the result or the failed step's reason. */
export function GenerateVerseProgress({
  run,
  onStop,
  onClose,
  onEdit,
}: GenerateVerseProgressProps) {
  const running = run?.status === 'running';
  const elapsed = useElapsedSeconds(run?.stepStartedAt ?? 0, running);

  const failedIndex = STEPS.findIndex(({ step }) => step === run?.failedAt);
  const active =
    run?.status === 'done'
      ? STEPS.length
      : run?.status === 'failed'
        ? failedIndex
        : STEPS.findIndex(({ step }) => step === run?.step);

  return (
    <Modal
      opened={Boolean(run)}
      onClose={onClose}
      title="Generate verse"
      centered
      closeOnClickOutside={!running}
      closeOnEscape={!running}
      withCloseButton={!running}
    >
      {run && (
        <Stack gap="lg">
          <Text fw={600}>{run.battleName}</Text>

          <Stepper
            active={active}
            orientation="vertical"
            size="sm"
            iconSize={28}
            allowNextStepsSelect={false}
            completedIcon={<MdCheck size={16} />}
          >
            {STEPS.map(({ step, label, description }, index) => {
              const failed = run.status === 'failed' && index === failedIndex;
              const inProgress = running && index === active;
              return (
                <Stepper.Step
                  key={step}
                  label={label}
                  description={
                    inProgress ? (
                      <>
                        {description}
                        <span className={classes.elapsed}> · {formatTimestamp(elapsed)}</span>
                      </>
                    ) : (
                      description
                    )
                  }
                  loading={inProgress}
                  color={failed ? 'red' : undefined}
                  icon={
                    failed ? <MdErrorOutline size={16} className={classes.failedIcon} /> : undefined
                  }
                  aria-current={inProgress ? 'step' : undefined}
                />
              );
            })}
          </Stepper>

          <div role="status" aria-live="polite">
            {running && (
              <Text size="sm" c="dimmed">
                A long battle takes a few minutes. Keep this tab and the dev server open; nothing is
                saved until the last step.
              </Text>
            )}
            {run.status === 'done' && (
              <Text size="sm">
                {run.lineCount} {run.lineCount === 1 ? 'line' : 'lines'} saved. The battle is now In
                Progress. Set each line&apos;s speaker and round in the editor.
              </Text>
            )}
            {run.status === 'failed' && (
              <Alert
                color="red"
                icon={<MdErrorOutline size={18} />}
                title={FAILURE_TITLES[run.failedAt ?? 'start']}
                classNames={{ title: classes.failureTitle }}
              >
                <Text size="sm" style={{ overflowWrap: 'anywhere' }}>
                  {run.message}
                </Text>
                <Text size="sm" mt="xs">
                  No generated lines were saved.
                </Text>
              </Alert>
            )}
          </div>

          <Group justify="flex-end" gap="sm">
            {running ? (
              <Button variant="default" onClick={onStop} disabled={run.step === 'saving'}>
                Stop
              </Button>
            ) : (
              <Button variant="default" onClick={onClose}>
                Close
              </Button>
            )}
            {run.status === 'done' && (
              <Button color="cyan" onClick={() => onEdit(run.battleId)}>
                Edit verses
              </Button>
            )}
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

/** Shows the running (or just finished) generation. Render it once per page. */
export function GenerateVerseModal() {
  const navigate = useNavigate();
  const run = useGenerateVerse((state) => state.run);
  const stop = useGenerateVerse((state) => state.stop);
  const close = useGenerateVerse((state) => state.close);

  return (
    <GenerateVerseProgress
      run={run}
      onStop={stop}
      onClose={close}
      onEdit={(battleId) => {
        close();
        navigate(`/admin/battles/${battleId}/verses`);
      }}
    />
  );
}

/** The row action. One generation runs at a time, so every button waits for it. */
export function GenerateVerseButton({ battle }: { battle: { id: string; name: string } }) {
  const start = useGenerateVerse((state) => state.start);
  const runningId = useGenerateVerse((state) =>
    state.run?.status === 'running' ? state.run.battleId : null
  );

  const confirm = () => {
    modals.openConfirmModal({
      title: 'Generate verse',
      children: (
        <Text>
          Transcribe <b>{battle.name}</b> from its YouTube audio on this machine? It can take a few
          minutes. The lines are saved as a draft for you to correct in the editor.
        </Text>
      ),
      labels: { confirm: 'Generate', cancel: 'Cancel' },
      confirmProps: { color: 'violet' },
      onConfirm: () => {
        start(battle);
      },
    });
  };

  return (
    <Button
      size="compact-xs"
      color="violet"
      onClick={confirm}
      disabled={runningId !== null && runningId !== battle.id}
      loading={runningId === battle.id}
    >
      Generate Verse
    </Button>
  );
}
