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
import { BattleVersesYoutubeProvider } from '@/pages/Verses/context/BattleVersesYoutubeContext';
import { YoutubePlayerToggle } from '@/pages/Verses/components/YoutubePlayerToggle';
import {
  useGetBattleVersesQuery,
  useGetVersesQuery,
  useUpdateBattleVersesMutation,
} from '@/graphql/generated/types';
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

function mapApiLines(
  verses: Array<{
    id: number;
    timestamp: number;
    roundNumber?: number | null;
    speaker: string;
    text: string;
  }> | null | undefined,
): EditableVerseLine[] {
  return sortVerseLines(
    (verses ?? []).map((line) => ({
      id: line.id,
      timestamp: line.timestamp,
      roundNumber: line.roundNumber ?? null,
      speaker: line.speaker,
      text: line.text,
    })),
  );
}

export function BattleVersesPage() {
  const { battleId = '' } = useParams();
  const navigate = useNavigate();
  const versesQueryKey = useGetVersesQuery.getKey();

  const { data, isLoading } = useGetBattleVersesQuery(
    { id: battleId },
    {
      enabled: Boolean(battleId),
      refetchOnWindowFocus: false,
    },
  );

  const { mutateAsync: updateBattleVerses, isPending: isSaving } =
    useUpdateBattleVersesMutation();

  const [lines, setLines] = useState<EditableVerseLine[]>([]);
  const [verseGroups, setVerseGroups] = useState<EditableVerseGroup[]>([]);
  const [rhymeTags, setRhymeTags] = useState<EditableLineRhymeTag[]>([]);
  const [extraSpeakers, setExtraSpeakers] = useState<string[]>([]);
  const [removedSpeakers, setRemovedSpeakers] = useState<string[]>([]);
  const [extraRounds, setExtraRounds] = useState<number[]>([]);
  const [removedRounds, setRemovedRounds] = useState<number[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const hydratedBattleIdRef = useRef<string | null>(null);

  const battle = data?.battle;

  useEffect(() => {
    if (!battle || !battleId) {
      setIsHydrated(false);
      return;
    }

    if (hydratedBattleIdRef.current === battleId) {
      return;
    }

    hydratedBattleIdRef.current = battleId;
    const cached = readBattleVersesEditorCache(battleId);

    if (cached) {
      setLines(cached.lines);
      setVerseGroups(cached.verseGroups);
      setRhymeTags(cached.rhymeTags);
      setExtraSpeakers(cached.extraSpeakers);
      setRemovedSpeakers(cached.removedSpeakers);
      setExtraRounds(cached.extraRounds ?? []);
      setRemovedRounds(cached.removedRounds ?? []);
    } else {
      const sortedLines = sortVerseLines(mapApiLines(battle.verses));
      const { lines: nextLines, idMap } = renumberVerseLinesWithIdMap(sortedLines);
      const nextVerseGroups = remapVerseGroupLineIds(
        mapApiVerseGroups(battle.verseGroups),
        idMap,
      );
      const nextRhymeTags = remapRhymeTagLineIds(
        mapApiRhymeTags(battle.rhymeTags),
        idMap,
      );

      setLines(nextLines);
      setVerseGroups(nextVerseGroups);
      setRhymeTags(nextRhymeTags);
      setExtraSpeakers([]);
      setRemovedSpeakers([]);
      setExtraRounds([]);
      setRemovedRounds([]);
      writeBattleVersesEditorCache(battleId, {
        lines: nextLines,
        verseGroups: nextVerseGroups,
        rhymeTags: nextRhymeTags,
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

  useEffect(() => {
    if (!battleId || !isHydrated || lines.length === 0) {
      return;
    }

    const existing = readBattleVersesEditorCache(battleId);
    writeBattleVersesEditorCache(battleId, {
      lines,
      verseGroups,
      rhymeTags,
      extraSpeakers,
      removedSpeakers,
      extraRounds,
      removedRounds,
      scrollTop: existing?.scrollTop ?? 0,
      selectedLineIds: existing?.selectedLineIds ?? [],
      showTimestamps: existing?.showTimestamps ?? true,
      showSpeakers: existing?.showSpeakers ?? true,
      showRounds: existing?.showRounds ?? true,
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
    verseGroups,
  ]);

  const emceeAliases = useMemo(
    () => battle?.emcees?.map((emcee) => emcee.alias).filter(Boolean) ?? [],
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

      const groupPayload = toVerseGroupInput(verseGroups);
      if (
        groupPayload.some(
          (group) =>
            !group.id ||
            !group.speaker ||
            group.startLineId > group.endLineId,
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

      const result = await updateBattleVerses({
        id: battleId,
        verses: payload,
        verseGroups: groupPayload,
        rhymeTags: rhymePayload,
      });

      if (result?.updateBattleVerses) {
        clearBattleVersesEditorCache(battleId);
        await queryClient.invalidateQueries({ queryKey: versesQueryKey });
        if (battle?.slug) {
          await revalidateWebsite([`/battles/${battle.slug}`]);
        }
        notifications.show({
          title: 'Saved',
          message: 'Verse lines, groups, and rhyme tags updated.',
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

  if (isLoading || !isHydrated) {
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
    <BattleVersesYoutubeProvider youtubeId={battle.youtubeId}>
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
            emceeAliases={emceeAliases}
            extraSpeakers={extraSpeakers}
            removedSpeakers={removedSpeakers}
            extraRounds={extraRounds}
            removedRounds={removedRounds}
            speakerOptions={speakerOptions}
            roundOptions={roundOptions}
            onLinesChange={setLines}
            onVerseGroupsChange={setVerseGroups}
            onRhymeTagsChange={setRhymeTags}
            onExtraSpeakersChange={setExtraSpeakers}
            onRemovedSpeakersChange={setRemovedSpeakers}
            onExtraRoundsChange={setExtraRounds}
            onRemovedRoundsChange={setRemovedRounds}
          />
          </Paper>
        )}
      </Stack>
    </BattleVersesYoutubeProvider>
  );
}
