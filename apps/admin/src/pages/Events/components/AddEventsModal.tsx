import { useMemo, useState } from 'react';
import { Box, Button, Flex, Group, Modal, Stack, Text, Textarea } from '@mantine/core';
import { useCreateEvents } from '@/api/events';
import { LeagueSelect } from '@/components/@lib/select/LeagueSelect/LeagueSelect';
import { LocationSelect } from '@/components/@lib/select/LocationSelect/LocationSelect';
import { useLeavingRows } from '@/components/LeavingRow/useLeavingRows';
import { getErrorMessage } from '@/utils/handleApiError';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import {
  eventDraftIssues,
  parseEventLines,
  repeatedEventNames,
  toSaveEventVariables,
} from '../lib/eventDrafts';
import { useAddEvents } from '../store/useAddEvents';
import { useEvent } from '../store/useEvent';
import { DraftEventRow } from './DraftEventRow';

const countEvents = (count: number) => `${count} ${count === 1 ? 'event' : 'events'}`;

interface Progress {
  done: number;
  total: number;
}

interface AddEventsModalProps {
  opened: boolean;
  onClose: () => void;
}

export function AddEventsModal({ opened, onClose }: AddEventsModalProps) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const saving = progress !== null;

  return (
    <Modal
      opened={opened}
      onClose={() => !saving && onClose()}
      withCloseButton={!saving}
      title="Add multiple events"
      size={960}
    >
      <AddEventsForm progress={progress} setProgress={setProgress} onClose={onClose} />
    </Modal>
  );
}

interface AddEventsFormProps {
  progress: Progress | null;
  setProgress: (progress: Progress | null) => void;
  onClose: () => void;
}

function AddEventsForm({ progress, setProgress, onClose }: AddEventsFormProps) {
  const { mutateAsync: createEventsAsync } = useCreateEvents();

  const leagueId = useAddEvents((e) => e.leagueId);
  const setLeagueId = useAddEvents((e) => e.setLeagueId);
  const locationId = useAddEvents((e) => e.locationId);
  const setLocationId = useAddEvents((e) => e.setLocationId);
  const lines = useAddEvents((e) => e.lines);
  const setLines = useAddEvents((e) => e.setLines);
  const drafts = useAddEvents((e) => e.drafts);
  const addDrafts = useAddEvents((e) => e.addDrafts);
  const updateDraft = useAddEvents((e) => e.updateDraft);
  const removeDraft = useAddEvents((e) => e.removeDraft);
  const reset = useAddEvents((e) => e.reset);
  const setPage = useEvent((e) => e.setPage);

  const saving = progress !== null;
  const { createdKeys, leave } = useLeavingRows(removeDraft);
  const [showIssues, setShowIssues] = useState(false);
  const [linesError, setLinesError] = useState('');

  const parsed = useMemo(() => parseEventLines(lines), [lines]);
  const repeatedNames = useMemo(() => repeatedEventNames(drafts), [drafts]);

  const addLines = () => {
    addDrafts(parsed);
    setLines('');
    setLinesError('');
    setShowIssues(false);
  };

  const save = async () => {
    setShowIssues(true);
    if (parsed.length > 0) {
      setLinesError('These events are not in the list yet. Add them or clear the text');
      return;
    }
    const shared = { leagueId, locationId };
    const ready =
      repeatedNames.size === 0 &&
      drafts.every((draft) => Object.keys(eventDraftIssues(draft, shared)).length === 0);
    if (!ready) {
      showErrorToast('Some details are missing. Check the fields in red');
      return;
    }

    let failed = 0;
    let done = 0;
    const leaving: Promise<void>[] = [];
    setProgress({ done, total: drafts.length });
    try {
      await createEventsAsync({
        events: drafts.map((draft) => toSaveEventVariables(draft, shared)),
        onResult: (index, error) => {
          const { key } = drafts[index];
          if (error) {
            failed += 1;
            updateDraft(key, { saveError: getErrorMessage(error) });
          } else {
            leaving.push(leave(key));
          }
          done += 1;
          setProgress({ done, total: drafts.length });
        },
      });
    } finally {
      // A created event still in the list could be saved twice.
      await Promise.all(leaving);
      setProgress(null);
    }

    setPage(1);
    if (failed > 0) {
      showErrorToast(`${countEvents(done - failed)} created, ${failed} not saved`);
      return;
    }
    showSuccessToast(`${countEvents(done)} created`);
    reset();
    onClose();
  };

  return (
    <Stack gap="md">
      <Stack gap={6}>
        <Flex gap="md" wrap="wrap" align="flex-start">
          <Box flex="1 1 220px" miw={0}>
            <LeagueSelect
              name="add-events-league"
              required={false}
              error={undefined}
              disabled={saving}
              value={leagueId}
              onChange={(value) => setLeagueId(value ?? '')}
              onBlur={() => {}}
            />
          </Box>
          <Box flex="1 1 220px" miw={0}>
            <LocationSelect
              name="add-events-location"
              required={false}
              error={undefined}
              disabled={saving}
              value={locationId}
              onChange={(value) => setLocationId(value ?? '')}
              onBlur={() => {}}
            />
          </Box>
        </Flex>
        <Text size="xs" c="dimmed">
          Used for every event below. You can pick another one on a single event.
        </Text>
      </Stack>
      <Textarea
        label="Events"
        description="Paste or type one event per line, with its date at the end."
        placeholder={'Ahon 15 - Dec 14, 2024\nIsabuhay 2025 - 2025-03-22'}
        autosize
        minRows={3}
        maxRows={10}
        disabled={saving}
        value={lines}
        error={linesError || undefined}
        onChange={(e) => {
          setLines(e.currentTarget.value);
          setLinesError('');
        }}
      />
      <Group gap="sm">
        <Button variant="light" disabled={parsed.length === 0 || saving} onClick={addLines}>
          {parsed.length > 0 ? `Add ${countEvents(parsed.length)} to the list` : 'Add to the list'}
        </Button>
        <Button
          variant="subtle"
          disabled={saving}
          onClick={() => addDrafts([{ name: '', date: null }])}
        >
          Add a blank event
        </Button>
      </Group>

      {drafts.map((draft, index) => (
        <DraftEventRow
          key={draft.key}
          draft={draft}
          number={index + 1}
          repeatedName={repeatedNames.has(draft.key)}
          showIssues={showIssues}
          disabled={saving}
          created={createdKeys.has(draft.key)}
        />
      ))}

      {drafts.length > 0 && (
        <Group
          justify="space-between"
          pos="sticky"
          bottom={0}
          py="sm"
          bg="var(--mantine-color-body)"
          style={{ zIndex: 1, borderTop: '1px solid var(--mantine-color-default-border)' }}
        >
          <Text size="sm" c="dimmed" aria-live="polite">
            {progress
              ? `Creating events: ${progress.done} of ${progress.total} done`
              : 'Closing this window keeps the list.'}
          </Text>
          <Button loading={saving} onClick={save}>
            Create {countEvents(drafts.length)}
          </Button>
        </Group>
      )}
    </Stack>
  );
}
