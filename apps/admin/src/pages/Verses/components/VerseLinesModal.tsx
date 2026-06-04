import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Flex,
  Group,
  Loader,
  Modal,
  NumberInput,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { MdPlaylistAdd } from 'react-icons/md';
import { VirtualVerseLinesList } from '@/pages/Verses/components/VirtualVerseLinesList';
import { RhymeTagsEditor } from '@/pages/Verses/components/RhymeTagsEditor';
import { VerseGroupsEditor } from '@/pages/Verses/components/VerseGroupsEditor';
import {
  useGetBattleVersesQuery,
  useGetVersesQuery,
  useUpdateBattleVersesMutation,
} from '@/graphql/generated/types';
import { getUniqueSpeakers } from '@/pages/Verses/lib/verse-lines-filter';
import {
  applyBulkRoundNumber,
  applyBulkSpeaker,
  getLineIdsInRange,
  getNextVerseLineId,
  sortVerseLines,
  toVerseLineInput,
  type EditableVerseLine,
} from '@/pages/Verses/lib/verse-lines';
import {
  mapApiVerseGroups,
  toVerseGroupInput,
  type EditableVerseGroup,
} from '@/pages/Verses/lib/verse-groups';
import {
  mapApiRhymeTags,
  removeRhymeTagsForLineIds,
  toRhymeTagInput,
  type EditableLineRhymeTag,
} from '@/pages/Verses/lib/rhyme-tags';
import { useVerse } from '@/pages/Verses/store/useVerse';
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

export function VerseLinesModal() {
  const opened = useVerse((e) => e.openLinesModal);
  const verseLinesBattle = useVerse((e) => e.verseLinesBattle);
  const resetLinesModal = useVerse((e) => e.resetLinesModal);

  const versesQueryKey = useGetVersesQuery.getKey();
  const { mutateAsync: updateBattleVerses, isPending: isSaving } =
    useUpdateBattleVersesMutation();

  const { data, isLoading, isFetching } = useGetBattleVersesQuery(
    { id: verseLinesBattle._id },
    { enabled: opened && Boolean(verseLinesBattle._id) },
  );

  const [lines, setLines] = useState<EditableVerseLine[]>([]);
  const [verseGroups, setVerseGroups] = useState<EditableVerseGroup[]>([]);
  const [rhymeTags, setRhymeTags] = useState<EditableLineRhymeTag[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set());
  const [bulkSpeaker, setBulkSpeaker] = useState('');
  const [bulkRound, setBulkRound] = useState<number | string>('');
  const [rangeStartId, setRangeStartId] = useState<number | string>('');
  const [rangeEndId, setRangeEndId] = useState<number | string>('');
  const [speakerOptions, setSpeakerOptions] = useState<{ value: string; label: string }[]>(
    [],
  );

  const battle = data?.battle;

  useEffect(() => {
    if (!opened || !battle) {
      return;
    }
    const mapped = mapApiLines(battle.verses);
    setLines(mapped);
    setVerseGroups(mapApiVerseGroups(battle.verseGroups));
    setRhymeTags(mapApiRhymeTags(battle.rhymeTags));
    setSelectedIds(new Set());
    setBulkSpeaker('');
    setBulkRound('');
    setRangeStartId('');
    setRangeEndId('');
    setSpeakerOptions(
      getUniqueSpeakers(
        mapped,
        battle.emcees?.map((emcee) => emcee.alias) ?? [],
      ).map((value) => ({ value, label: value })),
    );
  }, [opened, battle?._id, battle?.verses, battle?.verseGroups, battle?.rhymeTags, battle?.emcees]);

  const selectedLineId =
    selectedIds.size === 1 ? [...selectedIds][0]! : null;

  const allVisibleSelected =
    lines.length > 0 && lines.every((line) => selectedIds.has(line.id));
  const someVisibleSelected =
    lines.some((line) => selectedIds.has(line.id)) && !allVisibleSelected;

  const toggleSelectAllVisible = useCallback(() => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(lines.map((line) => line.id)));
  }, [allVisibleSelected, lines]);

  const selectAllLines = useCallback(() => {
    setSelectedIds(new Set(lines.map((line) => line.id)));
  }, [lines]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const resolveRangeIds = useCallback((): Set<number> | null => {
    const start =
      rangeStartId === '' || rangeStartId === null ? null : Number(rangeStartId);
    const end = rangeEndId === '' || rangeEndId === null ? null : Number(rangeEndId);

    if (start === null || end === null || Number.isNaN(start) || Number.isNaN(end)) {
      return null;
    }

    const ids = getLineIdsInRange(lines, start, end);
    return ids.size > 0 ? ids : null;
  }, [lines, rangeEndId, rangeStartId]);

  const rangeMatchCount = useMemo(() => {
    const ids = resolveRangeIds();
    return ids?.size ?? 0;
  }, [resolveRangeIds]);

  const selectRange = useCallback(() => {
    const ids = resolveRangeIds();
    if (!ids) {
      notifications.show({
        title: 'Invalid range',
        message: 'Enter a start and end line ID with at least one matching line.',
        color: 'red',
      });
      return;
    }
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        next.add(id);
      }
      return next;
    });
    notifications.show({
      title: 'Range selected',
      message: `${ids.size} line(s) added to selection.`,
      color: 'blue',
    });
  }, [resolveRangeIds]);

  const applyBulkToRange = useCallback(() => {
    const ids = resolveRangeIds();
    if (!ids) {
      notifications.show({
        title: 'Invalid range',
        message: 'Enter a start and end line ID with at least one matching line.',
        color: 'red',
      });
      return;
    }

    const hasSpeaker = bulkSpeaker.trim().length > 0;
    const roundValue =
      bulkRound === '' || bulkRound === null ? null : Number(bulkRound);
    const hasRound = roundValue !== null && !Number.isNaN(roundValue);

    if (!hasSpeaker && !hasRound) {
      notifications.show({
        title: 'Nothing to apply',
        message: 'Set a speaker and/or round before applying to the range.',
        color: 'yellow',
      });
      return;
    }

    let next = lines;
    if (hasSpeaker) {
      next = applyBulkSpeaker(next, ids, bulkSpeaker);
    }
    if (hasRound) {
      next = applyBulkRoundNumber(next, ids, roundValue);
    }
    setLines(next);
    setSelectedIds((current) => {
      const merged = new Set(current);
      for (const id of ids) {
        merged.add(id);
      }
      return merged;
    });
    notifications.show({
      title: 'Range updated',
      message: `Updated ${ids.size} line(s) from ID ${Math.min(Number(rangeStartId), Number(rangeEndId))} to ${Math.max(Number(rangeStartId), Number(rangeEndId))}. Save to persist.`,
      color: 'green',
    });
  }, [bulkRound, bulkSpeaker, lines, rangeEndId, rangeStartId, resolveRangeIds]);

  const toggleLine = useCallback((lineId: number) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(lineId)) {
        next.delete(lineId);
      } else {
        next.add(lineId);
      }
      return next;
    });
  }, []);

  const updateLine = useCallback(
    (lineId: number, patch: Partial<EditableVerseLine>) => {
      setLines((current) => {
        const index = current.findIndex((line) => line.id === lineId);
        if (index === -1) {
          return current;
        }
        const existing = current[index];
        const hasChange = (Object.keys(patch) as (keyof EditableVerseLine)[]).some(
          (key) => existing[key] !== patch[key],
        );
        if (!hasChange) {
          return current;
        }
        const next = current.slice();
        next[index] = { ...existing, ...patch };
        return next;
      });
    },
    [],
  );

  const deleteLine = useCallback((lineId: number) => {
    setLines((current) => current.filter((line) => line.id !== lineId));
    setRhymeTags((current) => removeRhymeTagsForLineIds(current, new Set([lineId])));
    setSelectedIds((current) => {
      const next = new Set(current);
      next.delete(lineId);
      return next;
    });
  }, []);

  const handleApplyBulk = () => {
    let next = lines;
    if (bulkSpeaker.trim()) {
      next = applyBulkSpeaker(next, selectedIds, bulkSpeaker);
    }
    const roundValue =
      bulkRound === '' || bulkRound === null ? null : Number(bulkRound);
    if (roundValue !== null && !Number.isNaN(roundValue)) {
      next = applyBulkRoundNumber(next, selectedIds, roundValue);
    }
    setLines(next);
    notifications.show({
      title: 'Bulk update applied',
      message: `Updated ${selectedIds.size} line(s) locally. Save to persist.`,
      color: 'blue',
    });
  };

  const handleAddLine = () => {
    const last = lines[lines.length - 1];
    setLines((current) => [
      ...current,
      {
        id: getNextVerseLineId(current),
        timestamp: last ? last.timestamp + 1 : 0,
        roundNumber: last?.roundNumber ?? 1,
        speaker: last?.speaker ?? battle?.emcees?.[0]?.alias ?? '',
        text: '',
      },
    ]);
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) {
      return;
    }
    setLines((current) => current.filter((line) => !selectedIds.has(line.id)));
    setRhymeTags((current) => removeRhymeTagsForLineIds(current, selectedIds));
    setSelectedIds(new Set());
  };

  const handleSave = async () => {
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
          message:
            'Each verse group needs an id, speaker, and a valid line id range.',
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
        id: verseLinesBattle._id,
        verses: payload,
        verseGroups: groupPayload,
        rhymeTags: rhymePayload,
      });

      if (result?.updateBattleVerses) {
        await queryClient.invalidateQueries({ queryKey: versesQueryKey });
        if (verseLinesBattle.slug) {
          await revalidateWebsite([`/battles/${verseLinesBattle.slug}`]);
        }
        notifications.show({
          title: 'Saved',
          message: 'Synced verse lines, groups, and rhyme tags updated.',
          color: 'green',
        });
        resetLinesModal();
      }
    } catch (error) {
      handleGraphQLError(error);
    }
  };

  const loading = isLoading || isFetching;
  const largeBattle = lines.length > 200;

  return (
    <Modal
      opened={opened}
      onClose={resetLinesModal}
      title={
        <Box>
          <Title order={4}>Edit synced lines</Title>
          <Text size="sm" c="dimmed">
            {verseLinesBattle.name}
            {battle?.youtubeId ? ` · ${battle.youtubeId}` : ''}
          </Text>
        </Box>
      }
      size="95%"
      radius={0}
      styles={{
        body: {
          padding: 'var(--mantine-spacing-md)',
          height: 'calc(90vh - 5rem)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      <Flex direction="column" gap="md" style={{ flex: 1, minHeight: 0 }}>
        <Flex gap="md" align="stretch" style={{ flex: 1, minHeight: 0 }}>
          <ScrollArea
            w={340}
            flex="0 0 340px"
            type="auto"
            offsetScrollbars
            style={{
              borderRight: '1px solid var(--mantine-color-default-border)',
              paddingRight: 'var(--mantine-spacing-md)',
            }}
          >
            <Stack gap="md" pr="xs">
              {largeBattle ? (
                <Text size="xs" c="dimmed">
                  Large battle ({lines.length.toLocaleString()} lines) — bulk-edit on the
                  left; line table on the right.
                </Text>
              ) : null}

              <Box>
                <Text size="sm" fw={600} mb="xs">
                  Bulk edit {selectedIds.size > 0 ? `(${selectedIds.size} selected)` : ''}
                </Text>

                <Stack gap="xs">
                  <Text size="xs" c="dimmed">
                    Line ID range (inclusive on line id)
                  </Text>
                  <Group grow>
                    <NumberInput
                      label="Start ID"
                      placeholder="0"
                      min={0}
                      value={rangeStartId}
                      onChange={setRangeStartId}
                    />
                    <NumberInput
                      label="End ID"
                      placeholder="99"
                      min={0}
                      value={rangeEndId}
                      onChange={setRangeEndId}
                    />
                  </Group>
                  <Text size="xs" c="dimmed">
                    {rangeMatchCount > 0
                      ? `${rangeMatchCount.toLocaleString()} matching`
                      : 'No matches in range'}
                  </Text>
                  <Button
                    variant="default"
                    fullWidth
                    onClick={selectRange}
                    disabled={rangeMatchCount === 0}
                  >
                    Select range
                  </Button>
                  <Button
                    variant="light"
                    color="teal"
                    fullWidth
                    onClick={applyBulkToRange}
                    disabled={rangeMatchCount === 0}
                  >
                    Apply speaker/round to range
                  </Button>

                  <Select
                    label="Speaker"
                    placeholder="Pick emcee"
                    data={speakerOptions}
                    value={bulkSpeaker || null}
                    onChange={(value) => setBulkSpeaker(value ?? '')}
                    searchable
                    clearable
                  />
                  <TextInput
                    label="Custom speaker"
                    placeholder="e.g. James Overman"
                    value={bulkSpeaker}
                    onChange={(event) => setBulkSpeaker(event.currentTarget.value)}
                  />
                  <NumberInput
                    label="Round"
                    placeholder="1"
                    min={1}
                    value={bulkRound}
                    onChange={setBulkRound}
                  />
                  <Button
                    variant="light"
                    fullWidth
                    onClick={handleApplyBulk}
                    disabled={selectedIds.size === 0}
                  >
                    Apply to selected
                  </Button>
                  <Button
                    variant="light"
                    color="red"
                    fullWidth
                    onClick={handleDeleteSelected}
                    disabled={selectedIds.size === 0}
                  >
                    Delete selected
                  </Button>
                  <Group grow>
                    <Button variant="subtle" size="compact-xs" onClick={selectAllLines}>
                      Select all
                    </Button>
                    <Button variant="subtle" size="compact-xs" onClick={clearSelection}>
                      Clear
                    </Button>
                  </Group>
                </Stack>
              </Box>

              <Divider />

              <VerseGroupsEditor
                groups={verseGroups}
                speakerOptions={speakerOptions}
                onChange={setVerseGroups}
              />

              <Divider />

              <RhymeTagsEditor
                lines={lines}
                tags={rhymeTags}
                selectedLineId={selectedLineId}
                onChange={setRhymeTags}
              />

              <Divider />

              <Stack gap="xs">
                <Text size="sm" c="dimmed">
                  {lines.length.toLocaleString()} line{lines.length === 1 ? '' : 's'}
                </Text>
                <Button
                  leftSection={<MdPlaylistAdd size={16} />}
                  variant="light"
                  fullWidth
                  onClick={handleAddLine}
                >
                  Add line
                </Button>
              </Stack>
            </Stack>
          </ScrollArea>

          <Box style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <Text size="sm" fw={600} mb="xs">
              Lines
            </Text>
            {loading ? (
              <Loader size="sm" />
            ) : lines.length === 0 ? (
              <Text ta="center" py="xl" c="dimmed">
                No synced lines yet. Add a line or import via scraper.
              </Text>
            ) : (
              <VirtualVerseLinesList
                lines={lines}
                selectedIds={selectedIds}
                allVisibleSelected={allVisibleSelected}
                someVisibleSelected={someVisibleSelected}
                onToggleSelectAllVisible={toggleSelectAllVisible}
                onToggleSelect={toggleLine}
                onUpdate={updateLine}
                onDelete={deleteLine}
              />
            )}
          </Box>
        </Flex>

        <Group justify="flex-end" pt="xs" style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}>
          <Button variant="default" onClick={resetLinesModal} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={isSaving} disabled={loading}>
            Save lines, groups & rhymes
          </Button>
        </Group>
      </Flex>
    </Modal>
  );
}
