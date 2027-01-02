import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Anchor, Box, Button, Group, Loader, Paper, Stack, Text, Title } from '@mantine/core';
import { useDebouncedCallback } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { useBattleLiveUpdates, useBattlePresence } from '@/api/battleLive';
import {
  useBattleVersesQuery,
  useIsSavingBattleVerses,
  useSaveBattleVerses,
  type BattleVerses,
} from '@/api/battles';
import type { BattleVersesSave } from '@/api/verse-normalization';
import { BattleLiveNotice } from '@/components/BattleLive/BattleLive';
import { BlocksSyncEditorWorkspace } from '@/pages/Verses/components/BlocksSyncEditorWorkspace';
import { ReviewMultisModal } from '@/pages/Verses/components/ReviewMultisModal';
import { VersesCompleteButton } from '@/pages/Verses/components/VersesCompleteButton';
import { YoutubePlayerToggle } from '@/pages/Verses/components/YoutubePlayerToggle';
import {
  BattleVersesEditorHistoryProvider,
  useBattleVersesEditorHistory,
} from '@/pages/Verses/context/BattleVersesEditorHistoryContext';
import {
  BattleVersesYoutubeProvider,
  useBattleVersesYoutube,
} from '@/pages/Verses/context/BattleVersesYoutubeContext';
import { MultiSoundsProvider, useMultiSounds } from '@/pages/Verses/context/MultiSoundsContext';
import { useDraftMultis } from '@/pages/Verses/hooks/useDraftMultis';
import {
  clearBattleVersesEditorCache,
  patchBattleVersesEditorCache,
  readBattleVersesEditorCache,
  takeBattleVersesEditorCache,
  writeBattleVersesEditorCache,
} from '@/pages/Verses/lib/battle-verses-editor-cache';
import type {
  BattleVersesHistorySnapshot,
  BattleVersesWorkspaceUiSnapshot,
} from '@/pages/Verses/lib/battle-verses-history';
import {
  mapApiReferences,
  remapReferenceLineIds,
  toReferenceInput,
  type EditableVerseReference,
} from '@/pages/Verses/lib/references';
import {
  fitRhymeTags,
  mapApiRhymeTags,
  remapRhymeTagLineIds,
  toRhymeTagInput,
  type EditableLineRhymeTag,
} from '@/pages/Verses/lib/rhyme-tags';
import {
  findLineProblem,
  findReferenceProblem,
  type SaveProblem,
  type SaveProblemPlace,
} from '@/pages/Verses/lib/save-problem';
import {
  mapApiVerseGroups,
  remapVerseGroupLineIds,
  toVerseGroupInput,
  type EditableVerseGroup,
} from '@/pages/Verses/lib/verse-groups';
import {
  countHiddenLines,
  renumberVerseLinesWithIdMap,
  sortVerseLines,
  toVerseLineInput,
  withLineUids,
  type EditableVerseLine,
} from '@/pages/Verses/lib/verse-lines';
import {
  buildRoundPool,
  DEFAULT_BATTLE_ROUNDS,
  toRoundOptions,
} from '@/pages/Verses/lib/verse-rounds';
import { buildSpeakerPool, toSpeakerOptions } from '@/pages/Verses/lib/verse-speakers';
import { getErrorMessage, handleApiError } from '@/utils/handleApiError';

export type { BattleVersesWorkspaceUiSnapshot } from '@/pages/Verses/lib/battle-verses-history';

function mapApiLines(
  verses:
    | Array<{
        id: number;
        uid?: string | null;
        timestamp: number;
        roundNumber?: number | null;
        speaker: string;
        text: string;
        hidden?: boolean;
      }>
    | null
    | undefined
): EditableVerseLine[] {
  return sortVerseLines(
    (verses ?? []).map((line) => ({
      id: line.id,
      uid: line.uid ?? undefined,
      timestamp: line.timestamp,
      roundNumber: line.roundNumber ?? null,
      speaker: line.speaker,
      text: line.text,
      hidden: line.hidden,
    }))
  );
}

/** What a save stores, plus the speaker and round lists kept with it. */
type EditorVerses = {
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  rhymeTags: EditableLineRhymeTag[];
  references: EditableVerseReference[];
  extraSpeakers: string[];
  removedSpeakers: string[];
  extraRounds: number[];
  removedRounds: number[];
};

const pickVerses = (data: EditorVerses): EditorVerses => ({
  lines: data.lines,
  verseGroups: data.verseGroups,
  rhymeTags: data.rhymeTags,
  references: data.references,
  extraSpeakers: data.extraSpeakers,
  removedSpeakers: data.removedSpeakers,
  extraRounds: data.extraRounds,
  removedRounds: data.removedRounds,
});

/** By identity: every edit replaces the array it changes. */
const isSameVerses = (saved: EditorVerses | null, current: EditorVerses) =>
  saved !== null &&
  (Object.keys(saved) as (keyof EditorVerses)[]).every((key) => saved[key] === current[key]);

/** The save's input, or what has to be fixed first. */
function prepareSave(
  data: EditorVerses,
  battleId: string
): { problem: SaveProblem } | { input: Omit<BattleVersesSave, 'expectedRevision'> } {
  const lineProblem = findLineProblem(data.lines);
  if (lineProblem) {
    return { problem: lineProblem };
  }

  const verses = toVerseLineInput(data.lines);

  const verseGroups = toVerseGroupInput(data.verseGroups, data.lines);
  if (
    verseGroups.some((group) => !group.id || !group.speaker || group.startLineId > group.endLineId)
  ) {
    return {
      problem: { message: 'Each verse group needs an id, speaker, and a valid line id range.' },
    };
  }

  const rhymeTags = toRhymeTagInput(fitRhymeTags(data.rhymeTags, verses));
  if (
    rhymeTags.some(
      (tag) => !tag.id || !tag.syllables.length || tag.syllables.some((syllable) => !syllable.word)
    )
  ) {
    return {
      problem: { message: 'Each rhyme tag needs an id and at least one syllable with a word.' },
    };
  }

  const referenceProblem = findReferenceProblem(data.references, data.lines, data.verseGroups);
  if (referenceProblem) {
    return { problem: referenceProblem };
  }

  return {
    input: {
      verses,
      verseGroups,
      rhymeTags,
      references: toReferenceInput(data.references, data.lines, battleId),
    },
  };
}

const AUTOSAVE_DELAY_MS = 1000;

/** `blocked`: the verses have a problem to fix, looked up again on every render. */
type SaveState =
  { kind: 'idle' | 'saving' | 'saved' | 'blocked' } | { kind: 'failed'; reason: string };

function SaveStatus({
  state,
  problem,
  hasUnsavedEdits,
  separator = '',
  onShowProblem,
}: {
  state: SaveState;
  problem: SaveProblem | null;
  hasUnsavedEdits: boolean;
  /** Put before the status when there is one. */
  separator?: string;
  onShowProblem: (place: SaveProblemPlace) => void;
}) {
  const reason = problem?.message ?? (state.kind === 'failed' ? state.reason : null);
  const isFailed = reason !== null && (problem !== null || hasUnsavedEdits);
  const place = problem?.place;
  const label =
    state.kind === 'saving'
      ? 'Saving…'
      : isFailed
        ? `Not saved: ${reason}`
        : hasUnsavedEdits
          ? 'Unsaved changes'
          : state.kind === 'idle'
            ? ''
            : 'All changes saved';

  return (
    <>
      <Text span inherit role="status" c={isFailed ? 'red' : undefined}>
        {label ? `${separator}${label}` : ''}
      </Text>
      {place ? (
        <Button
          size="compact-xs"
          variant="light"
          color="red"
          ml="xs"
          onClick={() => onShowProblem(place)}
        >
          Show me
        </Button>
      ) : null}
    </>
  );
}

type BattleVersesEditorShellProps = {
  battleId: string;
  battle: BattleVerses;
};

function BattleVersesEditorShell({ battleId, battle }: BattleVersesEditorShellProps) {
  useBattlePresence(battleId);
  const navigate = useNavigate();
  const history = useBattleVersesEditorHistory();
  const { isPlayerVisible, setPlayerVisible } = useBattleVersesYoutube();

  const { mutateAsync: saveBattleVerses } = useSaveBattleVerses();
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'idle' });
  const [isSavingManually, setSavingManually] = useState(false);
  // Saves run one after another, so each one sends the revision of the last.
  const saveQueueRef = useRef(Promise.resolve());
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const initialCache = useMemo(() => readBattleVersesEditorCache(battleId), [battleId]);

  const [lines, setLines] = useState<EditableVerseLine[]>([]);
  const handleLinesChange = useCallback(
    (nextLines: EditableVerseLine[]) => setLines(withLineUids(nextLines)),
    []
  );
  const [verseGroups, setVerseGroups] = useState<EditableVerseGroup[]>([]);
  const [rhymeTags, setRhymeTags] = useState<EditableLineRhymeTag[]>([]);
  const [references, setReferences] = useState<EditableVerseReference[]>([]);
  const [extraSpeakers, setExtraSpeakers] = useState<string[]>([]);
  const [removedSpeakers, setRemovedSpeakers] = useState<string[]>([]);
  const [extraRounds, setExtraRounds] = useState<number[]>([]);
  const [removedRounds, setRemovedRounds] = useState<number[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const hydratedBattleIdRef = useRef<string | null>(null);
  // The battle's versesRevision the current edits are based on; sent with the
  // save so it is rejected if another save landed in between.
  const baseRevisionRef = useRef(battle.versesRevision);
  // The state as loaded from the server (or last saved). While the editor
  // still holds exactly these arrays nothing was edited and no cache is kept.
  const baselineRef = useRef<EditorVerses | null>(null);
  const historyInitializedRef = useRef(false);
  const workspaceUiRef = useRef<BattleVersesWorkspaceUiSnapshot>({
    showTimestamps: initialCache?.showTimestamps ?? true,
    showSpeakers: initialCache?.showSpeakers ?? true,
    showRounds: initialCache?.showRounds ?? true,
    selectedLineIds: initialCache?.selectedLineIds ?? [],
  });
  const workspaceApplyUiRef = useRef<(ui: BattleVersesWorkspaceUiSnapshot) => void>(() => {});

  const showProblemRef = useRef<(place: SaveProblemPlace) => void>(() => {});

  const dataStateRef = useRef({
    lines,
    verseGroups,
    rhymeTags,
    references,
    extraSpeakers,
    removedSpeakers,
    extraRounds,
    removedRounds,
    isPlayerVisible,
  });

  dataStateRef.current = {
    lines,
    verseGroups,
    rhymeTags,
    references,
    extraSpeakers,
    removedSpeakers,
    extraRounds,
    removedRounds,
    isPlayerVisible,
  };

  const { book } = useMultiSounds();
  const {
    drafts,
    reviewDrafts,
    changeReviewDrafts,
    setLoadedLines,
    refresh: refreshDrafts,
    review: reviewBattle,
    hasDraftOnChangedLine,
    request: requestDrafts,
    approve: approveSomeDrafts,
    finish: finishDrafts,
  } = useDraftMultis(
    useCallback(() => dataStateRef.current, []),
    book
  );
  const [isReviewing, setReviewing] = useState(false);
  const isReviewingRef = useRef(isReviewing);
  isReviewingRef.current = isReviewing;
  // A save that started earlier still looks with the newest entries.
  const refreshDraftsRef = useRef(refreshDrafts);
  refreshDraftsRef.current = refreshDrafts;

  useEffect(() => {
    if (!battle || !battleId) {
      setIsHydrated(false);
      return;
    }

    if (hydratedBattleIdRef.current === battleId) {
      return;
    }

    hydratedBattleIdRef.current = battleId;
    historyInitializedRef.current = false;
    const cached = takeBattleVersesEditorCache(battleId, battle.versesRevision);
    baseRevisionRef.current = cached?.revision ?? battle.versesRevision;

    if (cached) {
      baselineRef.current = null;
      setLines(cached.lines);
      setLoadedLines(mapApiLines(battle.verses));
      setVerseGroups(cached.verseGroups);
      setRhymeTags(cached.rhymeTags);
      setReferences(cached.references ?? []);
      setExtraSpeakers(cached.extraSpeakers);
      setRemovedSpeakers(cached.removedSpeakers);
      setExtraRounds(cached.extraRounds ?? []);
      setRemovedRounds(cached.removedRounds ?? []);
      workspaceUiRef.current = {
        showTimestamps: cached.showTimestamps,
        showSpeakers: cached.showSpeakers,
        showRounds: cached.showRounds,
        selectedLineIds: cached.selectedLineIds,
      };
    } else {
      const sortedLines = withLineUids(mapApiLines(battle.verses));
      const { lines: nextLines, idMap } = renumberVerseLinesWithIdMap(sortedLines);
      const nextVerseGroups = remapVerseGroupLineIds(mapApiVerseGroups(battle.verseGroups), idMap);
      const nextRhymeTags = remapRhymeTagLineIds(mapApiRhymeTags(battle.rhymeTags), idMap);
      const nextReferences = remapReferenceLineIds(
        mapApiReferences(battle.references).map((reference) => {
          if (
            (reference.kind === 'line-reference' || reference.kind === 'line-parody') &&
            !reference.targetBattleId?.trim() &&
            reference.targetLineId != null
          ) {
            return { ...reference, targetBattleId: battleId };
          }

          return reference;
        }),
        idMap
      );

      const baseline = {
        lines: nextLines,
        verseGroups: nextVerseGroups,
        rhymeTags: nextRhymeTags,
        references: nextReferences,
        extraSpeakers: [],
        removedSpeakers: [],
        extraRounds: [],
        removedRounds: [],
      };
      baselineRef.current = baseline;
      setLines(baseline.lines);
      setLoadedLines(baseline.lines);
      setVerseGroups(baseline.verseGroups);
      setRhymeTags(baseline.rhymeTags);
      setReferences(baseline.references);
      setExtraSpeakers(baseline.extraSpeakers);
      setRemovedSpeakers(baseline.removedSpeakers);
      setExtraRounds(baseline.extraRounds);
      setRemovedRounds(baseline.removedRounds);
      workspaceUiRef.current = {
        showTimestamps: true,
        showSpeakers: true,
        showRounds: true,
        selectedLineIds: [],
      };
    }

    setIsHydrated(true);
  }, [battle, battleId, setLoadedLines]);

  useEffect(() => {
    const unregisterGetter = history.registerSnapshotGetter(() => {
      const data = dataStateRef.current;
      return {
        lines: data.lines,
        verseGroups: data.verseGroups,
        rhymeTags: data.rhymeTags,
        references: data.references,
        extraSpeakers: data.extraSpeakers,
        removedSpeakers: data.removedSpeakers,
        extraRounds: data.extraRounds,
        removedRounds: data.removedRounds,
        ...workspaceUiRef.current,
        isPlayerVisible: data.isPlayerVisible,
      };
    });

    const unregisterApplier = history.registerSnapshotApplier(
      (snapshot: BattleVersesHistorySnapshot) => {
        setLines(snapshot.lines);
        setVerseGroups(snapshot.verseGroups);
        setRhymeTags(snapshot.rhymeTags);
        setReferences(snapshot.references);
        setExtraSpeakers(snapshot.extraSpeakers);
        setRemovedSpeakers(snapshot.removedSpeakers);
        setExtraRounds(snapshot.extraRounds);
        setRemovedRounds(snapshot.removedRounds);
        setPlayerVisible(snapshot.isPlayerVisible, { recordHistory: false });
        workspaceApplyUiRef.current({
          showTimestamps: snapshot.showTimestamps,
          showSpeakers: snapshot.showSpeakers,
          showRounds: snapshot.showRounds,
          selectedLineIds: snapshot.selectedLineIds,
        });
        workspaceUiRef.current = {
          showTimestamps: snapshot.showTimestamps,
          showSpeakers: snapshot.showSpeakers,
          showRounds: snapshot.showRounds,
          selectedLineIds: snapshot.selectedLineIds,
        };
      }
    );

    return () => {
      unregisterGetter();
      unregisterApplier();
    };
  }, [history, setPlayerVisible]);

  useEffect(() => {
    if (!isHydrated || historyInitializedRef.current) {
      return;
    }

    historyInitializedRef.current = true;
    history.resetHistory({
      lines,
      verseGroups,
      rhymeTags,
      references,
      extraSpeakers,
      removedSpeakers,
      extraRounds,
      removedRounds,
      ...workspaceUiRef.current,
      isPlayerVisible,
    });
  }, [
    extraRounds,
    extraSpeakers,
    history,
    isHydrated,
    isPlayerVisible,
    lines,
    removedRounds,
    removedSpeakers,
    rhymeTags,
    references,
    verseGroups,
  ]);

  useEffect(() => {
    if (!battleId || !isHydrated || lines.length === 0) {
      return;
    }

    if (
      isSameVerses(baselineRef.current, {
        lines,
        verseGroups,
        rhymeTags,
        references,
        extraSpeakers,
        removedSpeakers,
        extraRounds,
        removedRounds,
      })
    ) {
      return;
    }

    const existing = readBattleVersesEditorCache(battleId);
    writeBattleVersesEditorCache(battleId, {
      revision: baseRevisionRef.current,
      lines,
      verseGroups,
      rhymeTags,
      references,
      extraSpeakers,
      removedSpeakers,
      extraRounds,
      removedRounds,
      scrollTop: existing?.scrollTop ?? 0,
      selectedLineIds: workspaceUiRef.current.selectedLineIds,
      showTimestamps: workspaceUiRef.current.showTimestamps,
      showSpeakers: workspaceUiRef.current.showSpeakers,
      showRounds: workspaceUiRef.current.showRounds,
    });
  }, [
    battleId,
    extraRounds,
    extraSpeakers,
    isHydrated,
    lines,
    removedRounds,
    removedSpeakers,
    rhymeTags,
    references,
    verseGroups,
  ]);

  const emceeAliases = useMemo(
    () =>
      battle?.emcees
        ?.map((emcee) => emcee.alias)
        .filter((alias): alias is string => Boolean(alias)) ?? [],
    [battle?.emcees]
  );

  const speakerOptions = useMemo(
    () =>
      toSpeakerOptions(
        buildSpeakerPool(emceeAliases, extraSpeakers, removedSpeakers, lines, verseGroups)
      ),
    [emceeAliases, extraSpeakers, lines, removedSpeakers, verseGroups]
  );

  const roundOptions = useMemo(
    () =>
      toRoundOptions(
        buildRoundPool(DEFAULT_BATTLE_ROUNDS, extraRounds, removedRounds, lines, verseGroups)
      ),
    [extraRounds, lines, removedRounds, verseGroups]
  );

  // Reads the newest state when it starts, because it may have waited for
  // another save. Edits made while it runs stay unsaved.
  const runSave = async (isManual: boolean): Promise<boolean> => {
    const edited = pickVerses(dataStateRef.current);
    if (!isManual && isSameVerses(baselineRef.current, edited)) {
      return false;
    }
    const data = { ...edited, rhymeTags: fitRhymeTags(edited.rhymeTags, edited.lines) };

    try {
      const prepared = prepareSave(data, battleId);
      if ('problem' in prepared) {
        if (isManual) {
          notifications.show({
            title: 'Not saved',
            message: prepared.problem.message,
            color: 'red',
            autoClose: 10000,
          });
          if (prepared.problem.place) {
            showProblemRef.current(prepared.problem.place);
          }
        }
        setSaveState({ kind: 'blocked' });
        return false;
      }
      if (data.rhymeTags !== edited.rhymeTags) {
        dataStateRef.current = { ...dataStateRef.current, rhymeTags: data.rhymeTags };
        setRhymeTags(data.rhymeTags);
      }

      setSaveState({ kind: 'saving' });
      const revision = await saveBattleVerses({
        battleId,
        input: { ...prepared.input, expectedRevision: baseRevisionRef.current },
      });

      baseRevisionRef.current = revision;
      baselineRef.current = data;
      if (isSameVerses(data, dataStateRef.current)) {
        clearBattleVersesEditorCache(battleId);
      } else {
        patchBattleVersesEditorCache(battleId, { revision });
      }
      setSaveState({ kind: 'saved' });
      // Not under the open review: a new search would change the list while it is being read.
      if (isMountedRef.current && !isReviewingRef.current) {
        refreshDraftsRef.current();
      }
      if (isManual) {
        notifications.show({
          title: 'Saved',
          message: 'Verse lines, groups, rhyme tags, and references updated.',
          color: 'green',
        });
      }
      return true;
    } catch (error) {
      setSaveState({ kind: 'failed', reason: getErrorMessage(error) });
      if (isManual || !isMountedRef.current) {
        handleApiError(error);
      }
      return false;
    }
  };

  const queueSave = (isManual: boolean) => {
    const save = saveQueueRef.current.then(() => runSave(isManual));
    saveQueueRef.current = save.then(() => {});
    return save;
  };

  const autosave = useDebouncedCallback(() => void queueSave(false), {
    delay: AUTOSAVE_DELAY_MS,
    flushOnUnmount: true,
  });

  const saveNow = async () => {
    autosave.cancel();
    setSavingManually(true);
    const isSaved = await queueSave(true);
    setSavingManually(false);
    return isSaved;
  };

  const openReview = () => {
    if (reviewBattle() > 0) {
      setReviewing(true);
    }
  };

  const handleSave = async () => {
    if ((await saveNow()) && hasDraftOnChangedLine()) {
      openReview();
    }
  };

  const handleFindMultis = (lineIds: ReadonlySet<number> | null) => {
    if (requestDrafts(lineIds) > 0) {
      setReviewing(true);
      return;
    }
    notifications.show({ message: 'No new multis were found.', color: 'gray' });
  };

  const addApprovedMultis = (approved: EditableLineRhymeTag[]) => {
    flushSync(() => setRhymeTags([...dataStateRef.current.rhymeTags, ...approved]));
    history.commitHistory('rhymeTags.approve');
  };

  const handleApproveMultis = () => {
    setReviewing(false);
    const approved = finishDrafts(true);
    if (approved.length > 0) {
      addApprovedMultis(approved);
      void saveNow();
    }
  };

  /** The review stays open; the automatic save takes several approvals in a row together. */
  const handleApproveSome = (ids: string[]) => {
    addApprovedMultis(approveSomeDrafts(ids));
    if (reviewDrafts.every((draft) => ids.includes(draft.id))) {
      setReviewing(false);
    }
    autosave();
  };

  const handleDiscardMultis = () => {
    setReviewing(false);
    finishDrafts(false);
  };

  const lineCountLabel = useMemo(() => {
    const total = `${lines.length.toLocaleString()} line${lines.length === 1 ? '' : 's'}`;
    const hidden = countHiddenLines(lines);
    return hidden > 0 ? `${total} · ${hidden.toLocaleString()} hidden` : total;
  }, [lines]);

  const prepared =
    saveState.kind === 'blocked' ? prepareSave(pickVerses(dataStateRef.current), battleId) : null;
  const problem = prepared && 'problem' in prepared ? prepared.problem : null;

  const saveStatus = {
    state: saveState,
    problem,
    hasUnsavedEdits: !isSameVerses(baselineRef.current, dataStateRef.current),
    onShowProblem: (place: SaveProblemPlace) => {
      setReviewing(false);
      showProblemRef.current(place);
    },
  };

  if (!isHydrated) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <Stack gap="md" style={{ height: 'calc(100vh - 120px)', minHeight: 400 }}>
      <Group justify="space-between" align="flex-start" wrap="wrap">
        <Box>
          <Anchor component={Link} to="/admin/battles" size="sm" mb="xs">
            Back to battles
          </Anchor>
          <Title order={2}>{battle.name}</Title>
          <Text size="sm" c="dimmed">
            {lineCountLabel}
            {battle.youtubeId ? ` · ${battle.youtubeId}` : ''}
            <SaveStatus separator=" · " {...saveStatus} />
          </Text>
        </Box>

        <Group gap="sm">
          <YoutubePlayerToggle />
          <VersesCompleteButton battle={battle} />
          <Button variant="default" onClick={() => navigate('/admin/battles')}>
            Close
          </Button>
          <Button onClick={handleSave} loading={isSavingManually}>
            Save
          </Button>
        </Group>
      </Group>
      <BattleLiveNotice battleId={battleId} verses onReload={() => window.location.reload()} />

      <Paper
        withBorder
        radius="md"
        p={0}
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <BlocksSyncEditorWorkspace
          battleId={battleId}
          youtubeId={battle.youtubeId}
          canMoveToJudging={!battle.promo}
          lines={lines}
          verseGroups={verseGroups}
          rhymeTags={rhymeTags}
          references={references}
          emceeAliases={emceeAliases}
          extraSpeakers={extraSpeakers}
          removedSpeakers={removedSpeakers}
          extraRounds={extraRounds}
          removedRounds={removedRounds}
          speakerOptions={speakerOptions}
          roundOptions={roundOptions}
          workspaceUiRef={workspaceUiRef}
          workspaceApplyUiRef={workspaceApplyUiRef}
          showProblemRef={showProblemRef}
          onLinesChange={handleLinesChange}
          onLineEdit={autosave}
          onVerseGroupsChange={setVerseGroups}
          onRhymeTagsChange={setRhymeTags}
          draftMultiCount={drafts.length}
          onFindMultis={handleFindMultis}
          onReviewMultis={openReview}
          onReferencesChange={setReferences}
          onExtraSpeakersChange={setExtraSpeakers}
          onRemovedSpeakersChange={setRemovedSpeakers}
          onExtraRoundsChange={setExtraRounds}
          onRemovedRoundsChange={setRemovedRounds}
        />
      </Paper>
      <ReviewMultisModal
        opened={isReviewing && reviewDrafts.length > 0}
        drafts={reviewDrafts}
        allDrafts={drafts}
        tags={rhymeTags}
        lines={lines}
        onChange={changeReviewDrafts}
        status={<SaveStatus {...saveStatus} />}
        onApproveSome={handleApproveSome}
        onApprove={handleApproveMultis}
        onDiscard={handleDiscardMultis}
        onClose={() => {
          setReviewing(false);
          refreshDrafts();
        }}
      />
    </Stack>
  );
}

export function BattleVersesPage() {
  const { battleId = '' } = useParams();
  useBattleLiveUpdates();

  // Always refetch on open: the editor decides between unsaved edits and the
  // server copy by revision, so it must not decide on a cached older copy. A
  // save still running (the editor saves as it closes) has to finish first.
  const isSaving = useIsSavingBattleVerses(battleId);
  const { data: battle, isFetchedAfterMount } = useBattleVersesQuery(battleId, {
    enabled: Boolean(battleId) && !isSaving,
    refetchOnMount: 'always',
    staleTime: 0,
  });

  if (!battleId) {
    return (
      <Stack gap="md">
        <Text c="dimmed">Missing battle id.</Text>
        <Anchor component={Link} to="/admin/battles">
          Back to battles
        </Anchor>
      </Stack>
    );
  }

  if (!isFetchedAfterMount) {
    return <Loader mt="md" size="sm" />;
  }

  if (!battle) {
    return (
      <Stack gap="md">
        <Text c="dimmed">Battle not found.</Text>
        <Anchor component={Link} to="/admin/battles">
          Back to battles
        </Anchor>
      </Stack>
    );
  }

  return (
    <BattleVersesEditorHistoryProvider>
      <BattleVersesYoutubeProvider youtubeId={battle.youtubeId}>
        <MultiSoundsProvider>
          <BattleVersesEditorShell battleId={battleId} battle={battle} />
        </MultiSoundsProvider>
      </BattleVersesYoutubeProvider>
    </BattleVersesEditorHistoryProvider>
  );
}
