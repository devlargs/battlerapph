import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Group, List, Modal, Stack, Switch, Text, Textarea } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useCreateBattles, useEventBattlesQuery, useReadPlaylist } from '@/api/battles';
import { useEmceeDirectoryQuery, useSaveEmcee } from '@/api/emcees';
import { useEventQuery } from '@/api/events';
import { EventSelect } from '@/components/@lib/select/EventSelect/EventSelect';
import { useLeavingRows } from '@/components/LeavingRow/useLeavingRows';
import { getErrorMessage, handleApiError } from '@/utils/handleApiError';
import { showErrorToast } from '@/utils/showErrorToast';
import { showSuccessToast } from '@/utils/showSuccessToast';
import {
  createEmceeFinder,
  createEmceeMatcher,
  draftIssues,
  parseLineup,
  repeatedNameKeys,
  toSaveVariables,
  unknownNames,
} from '../lib/lineup';
import { blankBattle, useAddBattles } from '../store/useAddBattles';
import { useBattle } from '../store/useBattle';
import { DraftBattleRow } from './DraftBattleRow';
import { EventPoster } from './EventPoster';
import { PlaylistField } from './PlaylistField';
import classes from './EventPoster.module.css';

const countBattles = (count: number) => `${count} ${count === 1 ? 'battle' : 'battles'}`;
const countNewEmcees = (count: number) => `${count} new ${count === 1 ? 'emcee' : 'emcees'}`;

interface AddBattlesModalProps {
  opened: boolean;
  onClose: () => void;
  /** Picked when the window opens, e.g. from an Events row; the list kept so far stays. */
  eventId?: string;
}

export function AddBattlesModal({ opened, onClose, eventId }: AddBattlesModalProps) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const saving = progress !== null;

  useEffect(() => {
    if (opened && eventId) useAddBattles.getState().setEventId(eventId);
  }, [opened, eventId]);

  return (
    <Modal
      opened={opened}
      onClose={() => !saving && onClose()}
      withCloseButton={!saving}
      title="Add multiple battles"
      size={1120}
    >
      <AddBattlesForm progress={progress} setProgress={setProgress} onClose={onClose} />
    </Modal>
  );
}

interface AddBattlesFormProps {
  progress: { done: number; total: number } | null;
  setProgress: (progress: { done: number; total: number } | null) => void;
  onClose: () => void;
}

function AddBattlesForm({ progress, setProgress, onClose }: AddBattlesFormProps) {
  const { mutateAsync: createBattlesAsync } = useCreateBattles();
  const { mutateAsync: saveEmceeAsync } = useSaveEmcee();
  const { data: directory, error: directoryError } = useEmceeDirectoryQuery();

  const eventId = useAddBattles((e) => e.eventId);
  const setEventId = useAddBattles((e) => e.setEventId);
  const lineup = useAddBattles((e) => e.lineup);
  const setLineup = useAddBattles((e) => e.setLineup);
  const fromPlaylist = useAddBattles((e) => e.fromPlaylist);
  const setFromPlaylist = useAddBattles((e) => e.setFromPlaylist);
  const drafts = useAddBattles((e) => e.drafts);
  const addDrafts = useAddBattles((e) => e.addDrafts);
  const updateDraft = useAddBattles((e) => e.updateDraft);
  const removeDraft = useAddBattles((e) => e.removeDraft);
  const reset = useAddBattles((e) => e.reset);
  const setPage = useBattle((e) => e.setPage);

  const playlist = useReadPlaylist();
  const saving = progress !== null;
  // Not reloaded while saving, or a main event just created would show up as the one it replaces.
  const { data: eventBattles } = useEventBattlesQuery(eventId, {
    enabled: Boolean(eventId) && !saving,
  });
  const currentMainEvent = eventId
    ? eventBattles?.find((battle) => battle.isMainEvent)?.name
    : undefined;
  const offersMainEvent = !currentMainEvent && !drafts.some((draft) => draft.isMainEvent);

  // The event's own playlist fills an empty playlist field; a typed link is never replaced.
  const { data: event } = useEventQuery(eventId, { enabled: Boolean(eventId) });
  const eventPlaylist = event?.id === eventId ? event.youtubePlaylistUrl : null;
  useEffect(() => {
    const { playlistUrl, setPlaylistUrl } = useAddBattles.getState();
    if (fromPlaylist && eventPlaylist && !playlistUrl.trim()) setPlaylistUrl(eventPlaylist);
  }, [fromPlaylist, eventPlaylist]);

  const [showIssues, setShowIssues] = useState(false);
  const [lineupError, setLineupError] = useState('');
  const { createdKeys, leave } = useLeavingRows(removeDraft);
  const [addingEmcee, setAddingEmcee] = useState<string | null>(null);
  const [addingAll, setAddingAll] = useState(false);

  const matchEmcees = useMemo(() => createEmceeMatcher(directory ?? []), [directory]);
  const findEmcee = useMemo(
    () => createEmceeFinder(directory ?? [], matchEmcees),
    [directory, matchEmcees]
  );
  const emceeOptions = useMemo(
    () => (directory ?? []).map(({ id, alias }) => ({ value: id, label: alias })),
    [directory]
  );
  const repeatedNames = useMemo(() => repeatedNameKeys(drafts, findEmcee), [drafts, findEmcee]);
  const parsed = useMemo(() => parseLineup(lineup), [lineup]);
  const newNames = useMemo(
    () => (directory ? unknownNames(drafts, matchEmcees) : []),
    [directory, drafts, matchEmcees]
  );

  const addLineup = () => {
    addDrafts(parsed.battles);
    setLineup(parsed.rest.join('\n'));
    setLineupError(
      parsed.rest.length > 0
        ? 'Not added: each line needs a battle like “Plazma vs Nasha”, with equal sides'
        : ''
    );
    setShowIssues(false);
  };

  // Rows match names on render, so every battle with this name picks up the new emcee.
  const addEmcee = useCallback(
    async (alias: string) => {
      setAddingEmcee(alias);
      try {
        await saveEmceeAsync({ input: { alias, isComplete: false } });
        showSuccessToast(`${alias} added to the emcees`);
      } catch (error) {
        handleApiError(error);
      } finally {
        setAddingEmcee(null);
      }
    },
    [saveEmceeAsync]
  );

  // One at a time, like Add Emcee, so one refused name does not stop the others.
  const addAllEmcees = async (names: string[]) => {
    setAddingAll(true);
    const refused: string[] = [];
    try {
      for (const alias of names) {
        setAddingEmcee(alias);
        try {
          await saveEmceeAsync({ input: { alias, isComplete: false } });
        } catch (error) {
          refused.push(`${alias}: ${getErrorMessage(error)}`);
        }
      }
    } finally {
      setAddingEmcee(null);
      setAddingAll(false);
    }
    const added = names.length - refused.length;
    if (refused.length === 0) {
      showSuccessToast(`${countNewEmcees(added)} added to the emcees`);
      return;
    }
    const prefix = added > 0 ? `${countNewEmcees(added)} added. ` : '';
    showErrorToast(`${prefix}Not added: ${refused.join('; ')}`);
  };

  const confirmAddAllEmcees = () => {
    const names = newNames;
    modals.openConfirmModal({
      title: `Add ${countNewEmcees(names.length)}?`,
      children: (
        <Stack gap="xs">
          <Text size="sm">
            {names.length === 1 ? 'This name matches' : 'These names match'} no emcee. Each is added
            with the name as its alias and marked not complete, even if the battles are not created.
          </Text>
          <List size="sm" spacing={2} mah={240} style={{ overflowY: 'auto' }}>
            {names.map((name) => (
              <List.Item key={name}>{name}</List.Item>
            ))}
          </List>
        </Stack>
      ),
      labels: { confirm: `Add ${countNewEmcees(names.length)}`, cancel: 'Cancel' },
      onConfirm: () => void addAllEmcees(names),
    });
  };

  const save = async () => {
    setShowIssues(true);
    if (parsed.battles.length > 0) {
      setFromPlaylist(false);
      setLineupError('These battles are not in the list yet. Add them or clear the text');
      return;
    }
    const ready =
      eventId &&
      repeatedNames.size === 0 &&
      drafts.every((draft) => Object.keys(draftIssues(draft, findEmcee)).length === 0);
    if (!ready) {
      showErrorToast('Some details are missing. Check the fields in red');
      return;
    }

    let failed = 0;
    let done = 0;
    const leaving: Promise<void>[] = [];
    setProgress({ done, total: drafts.length });
    try {
      await createBattlesAsync({
        battles: drafts.map((draft) => toSaveVariables(draft, eventId, findEmcee)),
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
      // A created battle still in the list could be saved twice.
      await Promise.all(leaving);
      setProgress(null);
    }

    setPage(1);
    if (failed > 0) {
      showErrorToast(`${countBattles(done - failed)} created, ${failed} not saved`);
      return;
    }
    showSuccessToast(`${countBattles(done)} created`);
    reset();
    onClose();
  };

  return (
    <Stack gap="md">
      <div className={classes.layout}>
        <Stack gap="md">
          <EventSelect
            newestFirst
            pictureInField={false}
            name="add-battles-event"
            required
            disabled={saving}
            value={eventId}
            onChange={(value) => setEventId(value ?? '')}
            onBlur={() => {}}
            error={showIssues && !eventId ? 'Pick the event of these battles' : undefined}
          />
          {currentMainEvent && (
            <Text size="sm" c="dimmed">
              Main event: {currentMainEvent}. To change it, open View battles on the Events page.
            </Text>
          )}
        </Stack>
        <EventPoster eventId={eventId} />
        <Stack gap="md">
          <Switch
            w="fit-content"
            label="Add from video playlist"
            checked={fromPlaylist}
            disabled={saving || playlist.isPending}
            onChange={(e) => setFromPlaylist(e.currentTarget.checked)}
          />
          {fromPlaylist ? (
            <PlaylistField playlist={playlist} disabled={saving} />
          ) : (
            <Textarea
              label="Lineup"
              description="Paste or type one battle per line. For teams, put a slash between teammates."
              placeholder={
                'Plazma vs Nasha\nFrooz vs Negho Gy\nShehyee / Smugglaz vs Loonie / Abra'
              }
              autosize
              minRows={3}
              maxRows={10}
              disabled={saving}
              value={lineup}
              error={lineupError || undefined}
              onChange={(e) => {
                setLineup(e.currentTarget.value);
                setLineupError('');
              }}
            />
          )}
          <Group gap="sm">
            {!fromPlaylist && (
              <Button variant="light" disabled={!lineup.trim() || saving} onClick={addLineup}>
                {parsed.battles.length > 0
                  ? `Add ${countBattles(parsed.battles.length)} to the list`
                  : 'Add to the list'}
              </Button>
            )}
            <Button variant="subtle" disabled={saving} onClick={() => addDrafts([blankBattle()])}>
              Add a blank battle
            </Button>
          </Group>
        </Stack>
      </div>

      {directoryError && (
        <Alert color="red" title="The emcees could not be loaded">
          {getErrorMessage(directoryError)}
        </Alert>
      )}

      {drafts.map((draft, index) => (
        <DraftBattleRow
          key={draft.key}
          draft={draft}
          number={index + 1}
          emcees={emceeOptions}
          findEmcee={findEmcee}
          matchEmcees={matchEmcees}
          addingEmcee={addingEmcee}
          onAddEmcee={addEmcee}
          emceesReady={Boolean(directory)}
          repeatedName={repeatedNames.has(draft.key)}
          offersMainEvent={offersMainEvent}
          currentMainEvent={currentMainEvent}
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
              ? `Creating battles: ${progress.done} of ${progress.total} done`
              : 'Closing this window keeps the list.'}
          </Text>
          <Group gap="sm">
            {newNames.length > 0 && (
              <Button
                variant="light"
                loading={addingAll}
                disabled={saving || addingEmcee !== null}
                onClick={confirmAddAllEmcees}
              >
                Add {countNewEmcees(newNames.length)}
              </Button>
            )}
            <Button loading={saving} disabled={playlist.isPending || addingAll} onClick={save}>
              Create {countBattles(drafts.length)}
            </Button>
          </Group>
        </Group>
      )}
    </Stack>
  );
}
