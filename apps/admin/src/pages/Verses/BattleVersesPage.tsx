import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Anchor,
  Box,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { BlocksSyncEditorWorkspace } from '@/pages/Verses/components/BlocksSyncEditorWorkspace';
import { YoutubePlayerToggle } from '@/pages/Verses/components/YoutubePlayerToggle';
import { BattleVersesEditorHistoryProvider } from '@/pages/Verses/context/BattleVersesEditorHistoryContext';
import { useBattleVersesEditorHistory } from '@/pages/Verses/context/BattleVersesEditorHistoryContext';
import {
  BattleVersesYoutubeProvider,
  useBattleVersesYoutube,
} from '@/pages/Verses/context/BattleVersesYoutubeContext';
import {
  useGetBattleVersesQuery,
  useGetVersesQuery,
  useUpdateBattleVersesMutation,
  type GetBattleVersesQuery,
} from '@/graphql/generated/types';
import type {
  BattleVersesHistorySnapshot,
  BattleVersesWorkspaceUiSnapshot,
} from '@/pages/Verses/lib/battle-verses-history';
import { buildSpeakerPool, toSpeakerOptions } from '@/pages/Verses/lib/verse-speakers';
import {
  buildRoundPool,
  DEFAULT_BATTLE_ROUNDS,
  toRoundOptions,
} from '@/pages/Verses/lib/verse-rounds';
import {
  renumberVerseLinesWithIdMap,
  sortVerseLines,
  toVerseLineInput,
  type EditableVerseLine,
} from '@/pages/Verses/lib/verse-lines';
import {
  mapApiRhymeTags,
  remapRhymeTagLineIds,
  toRhymeTagInput,
  type EditableLineRhymeTag,
} from '@/pages/Verses/lib/rhyme-tags';
import {
  mapApiReferences,
  remapReferenceLineIds,
  toReferenceInput,
  isReferenceComplete,
  type EditableVerseReference,
} from '@/pages/Verses/lib/references';
import {
  mapApiVerseGroups,
  remapVerseGroupLineIds,
  toVerseGroupInput,
  type EditableVerseGroup,
} from '@/pages/Verses/lib/verse-groups';
import {
  clearBattleVersesEditorCache,
  readBattleVersesEditorCache,
  writeBattleVersesEditorCache,
} from '@/pages/Verses/lib/battle-verses-editor-cache';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';

export type { BattleVersesWorkspaceUiSnapshot } from '@/pages/Verses/lib/battle-verses-history';

function mapApiLines(
  verses: Array<{
    id: number;
    uid?: string | null;
    timestamp: number;
    roundNumber?: number | null;
    speaker: string;
    text: string;
  }> | null | undefined,
): EditableVerseLine[] {
  return sortVerseLines(
    (verses ?? []).map((line) => ({
      id: line.id,
      uid: line.uid ?? undefined,
      timestamp: line.timestamp,
      roundNumber: line.roundNumber ?? null,
      speaker: line.speaker,
      text: line.text,
    })),
  );
}

type BattleVersesEditorShellProps = {
  battleId: string;
  battle: NonNullable<GetBattleVersesQuery['battle']>;
};

function BattleVersesEditorShell({ battleId, battle }: BattleVersesEditorShellProps) {
  const navigate = useNavigate();
  const versesQueryKey = useGetVersesQuery.getKey();
  const history = useBattleVersesEditorHistory();
  const { isPlayerVisible, setPlayerVisible } = useBattleVersesYoutube();

  const { mutateAsync: updateBattleVerses, isPending: isSaving } =
    useUpdateBattleVersesMutation();

  const initialCache = useMemo(
    () => readBattleVersesEditorCache(battleId),
    [battleId],
  );

  const [lines, setLines] = useState<EditableVerseLine[]>([]);
  const [verseGroups, setVerseGroups] = useState<EditableVerseGroup[]>([]);
  const [rhymeTags, setRhymeTags] = useState<EditableLineRhymeTag[]>([]);
  const [references, setReferences] = useState<EditableVerseReference[]>([]);
  const [extraSpeakers, setExtraSpeakers] = useState<string[]>([]);
  const [removedSpeakers, setRemovedSpeakers] = useState<string[]>([]);
  const [extraRounds, setExtraRounds] = useState<number[]>([]);
  const [removedRounds, setRemovedRounds] = useState<number[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const hydratedBattleIdRef = useRef<string | null>(null);
  const historyInitializedRef = useRef(false);
  const workspaceUiRef = useRef<BattleVersesWorkspaceUiSnapshot>({
    showTimestamps: initialCache?.showTimestamps ?? true,
    showSpeakers: initialCache?.showSpeakers ?? true,
    showRounds: initialCache?.showRounds ?? true,
    selectedLineIds: initialCache?.selectedLineIds ?? [],
  });
  const workspaceApplyUiRef = useRef<(ui: BattleVersesWorkspaceUiSnapshot) => void>(
    () => {},
  );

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
    const cached = readBattleVersesEditorCache(battleId);

    if (cached) {
      setLines(cached.lines);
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
      const sortedLines = sortVerseLines(mapApiLines(battle.verses));
      const { lines: nextLines, idMap } = renumberVerseLinesWithIdMap(sortedLines);
      const nextVerseGroups = remapVerseGroupLineIds(
        mapApiVerseGroups(battle.verseGroups),
        idMap,
      );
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
        idMap,
      );

      setLines(nextLines);
      setVerseGroups(nextVerseGroups);
      setRhymeTags(nextRhymeTags);
      setReferences(nextReferences);
      setExtraSpeakers([]);
      setRemovedSpeakers([]);
      setExtraRounds([]);
      setRemovedRounds([]);
      workspaceUiRef.current = {
        showTimestamps: true,
        showSpeakers: true,
        showRounds: true,
        selectedLineIds: [],
      };
      writeBattleVersesEditorCache(battleId, {
        lines: nextLines,
        verseGroups: nextVerseGroups,
        rhymeTags: nextRhymeTags,
        references: nextReferences,
        extraSpeakers: [],
        removedSpeakers: [],
        extraRounds: [],
        removedRounds: [],
        scrollTop: 0,
        selectedLineIds: [],
        showTimestamps: true,
        showSpeakers: true,
        showRounds: true,
      });
    }

    setIsHydrated(true);
  }, [battle, battleId]);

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
      },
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

    const existing = readBattleVersesEditorCache(battleId);
    writeBattleVersesEditorCache(battleId, {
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
    [battle?.emcees],
  );

  const speakerOptions = useMemo(
    () =>
      toSpeakerOptions(
        buildSpeakerPool(
          emceeAliases,
          extraSpeakers,
          removedSpeakers,
          lines,
          verseGroups,
        ),
      ),
    [emceeAliases, extraSpeakers, lines, removedSpeakers, verseGroups],
  );

  const roundOptions = useMemo(
    () =>
      toRoundOptions(
        buildRoundPool(
          DEFAULT_BATTLE_ROUNDS,
          extraRounds,
          removedRounds,
          lines,
          verseGroups,
        ),
      ),
    [extraRounds, lines, removedRounds, verseGroups],
  );

  const handleSave = async () => {
    if (!battleId) {
      return;
    }

    try {
      const payload = toVerseLineInput(lines);
      if (payload.some((line) => !line.speaker || !line.text)) {
        notifications.show({
          title: 'Validation',
          message: 'Every line needs a speaker and text before saving.',
          color: 'red',
        });
        return;
      }

      const groupPayload = toVerseGroupInput(verseGroups, lines);
      if (
        groupPayload.some(
          (group) =>
            !group.id || !group.speaker || group.startLineId > group.endLineId,
        )
      ) {
        notifications.show({
          title: 'Validation',
          message: 'Each verse group needs an id, speaker, and a valid line id range.',
          color: 'red',
        });
        return;
      }

      const rhymePayload = toRhymeTagInput(rhymeTags);
      if (
        rhymePayload.some(
          (tag) =>
            !tag.id ||
            !tag.syllables.length ||
            tag.syllables.some((syllable) => !syllable.word),
        )
      ) {
        notifications.show({
          title: 'Validation',
          message: 'Each rhyme tag needs an id and at least one syllable with a word.',
          color: 'red',
        });
        return;
      }

      const referencePayload = toReferenceInput(references, lines, battleId);
      if (references.some((reference) => !isReferenceComplete(reference))) {
        notifications.show({
          title: 'Validation',
          message:
            'Line references need both a target battle and target line before saving.',
          color: 'red',
        });
        return;
      }

      const result = await updateBattleVerses({
        id: battleId,
        verses: payload,
        verseGroups: groupPayload,
        rhymeTags: rhymePayload,
        references: referencePayload,
      });

      if (result?.updateBattleVerses) {
        clearBattleVersesEditorCache(battleId);
        await queryClient.invalidateQueries({ queryKey: versesQueryKey });
        if (battle?.slug) {
          await revalidateWebsite([`/battles/${battle.slug}`]);
        }
        notifications.show({
          title: 'Saved',
          message: 'Verse lines, groups, rhyme tags, and references updated.',
          color: 'green',
        });
      }
    } catch (error) {
      handleGraphQLError(error);
    }
  };

  const lineCountLabel = useMemo(
    () => `${lines.length.toLocaleString()} line${lines.length === 1 ? '' : 's'}`,
    [lines.length],
  );

  if (!isHydrated) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <Stack gap="md" style={{ height: 'calc(100vh - 120px)', minHeight: 400 }}>
      <Group justify="space-between" align="flex-start" wrap="wrap">
        <Box>
          <Anchor component={Link} to="/admin/verses" size="sm" mb="xs">
            Back to verses
          </Anchor>
          <Title order={2}>{battle.name}</Title>
          <Text size="sm" c="dimmed">
            {lineCountLabel}
            {battle.youtubeId ? ` · ${battle.youtubeId}` : ''}
          </Text>
        </Box>

        <Group gap="sm">
          <YoutubePlayerToggle />
          <Button variant="default" onClick={() => navigate('/admin/verses')}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={isSaving}>
            Save
          </Button>
        </Group>
      </Group>

      {lines.length === 0 ? (
        <Text c="dimmed">No synced lines yet. Add lines from the verses table first.</Text>
      ) : (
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
            onLinesChange={setLines}
            onVerseGroupsChange={setVerseGroups}
            onRhymeTagsChange={setRhymeTags}
            onReferencesChange={setReferences}
            onExtraSpeakersChange={setExtraSpeakers}
            onRemovedSpeakersChange={setRemovedSpeakers}
            onExtraRoundsChange={setExtraRounds}
            onRemovedRoundsChange={setRemovedRounds}
          />
        </Paper>
      )}
    </Stack>
  );
}

export function BattleVersesPage() {
  const { battleId = '' } = useParams();

  const { data, isLoading } = useGetBattleVersesQuery(
    { id: battleId },
    {
      enabled: Boolean(battleId),
      refetchOnWindowFocus: false,
    },
  );

  const battle = data?.battle;

  if (!battleId) {
    return (
      <Stack gap="md">
        <Text c="dimmed">Missing battle id.</Text>
        <Anchor component={Link} to="/admin/verses">
          Back to verses
        </Anchor>
      </Stack>
    );
  }

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  if (!battle) {
    return (
      <Stack gap="md">
        <Text c="dimmed">Battle not found.</Text>
        <Anchor component={Link} to="/admin/verses">
          Back to verses
        </Anchor>
      </Stack>
    );
  }

  return (
    <BattleVersesEditorHistoryProvider>
      <BattleVersesYoutubeProvider youtubeId={battle.youtubeId}>
        <BattleVersesEditorShell battleId={battleId} battle={battle} />
      </BattleVersesYoutubeProvider>
    </BattleVersesEditorHistoryProvider>
  );
}
