import { useMemo, useState } from 'react';
import { battleRoundName, battleRoundShortName } from '@battlerapph/utils';
import { MdDelete } from 'react-icons/md';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import {
  addRoundToRegistry,
  buildRoundPool,
  DEFAULT_BATTLE_ROUNDS,
  getRoundUsage,
  isRoundInUse,
  removeRoundFromRegistry,
} from '@/pages/Verses/lib/verse-rounds';

type RoundsManagerModalProps = {
  opened: boolean;
  onClose: () => void;
  extraRounds: number[];
  removedRounds: number[];
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  onExtraRoundsChange: (rounds: number[]) => void;
  onRemovedRoundsChange: (rounds: number[]) => void;
};

export function RoundsManagerModal({
  opened,
  onClose,
  extraRounds,
  removedRounds,
  lines,
  verseGroups,
  onExtraRoundsChange,
  onRemovedRoundsChange,
}: RoundsManagerModalProps) {
  const [newRound, setNewRound] = useState('');

  const rounds = useMemo(
    () => buildRoundPool(DEFAULT_BATTLE_ROUNDS, extraRounds, removedRounds, lines, verseGroups),
    [extraRounds, lines, removedRounds, verseGroups]
  );

  const handleAddRound = () => {
    const result = addRoundToRegistry(newRound, rounds, extraRounds, removedRounds);

    if (!result) {
      notifications.show({
        title: 'Could not add round',
        message:
          'Enter a number from 1 to 99, or Intro, Judging or Results, that is not listed yet.',
        color: 'red',
      });
      return;
    }

    onExtraRoundsChange(result.extraRounds);
    onRemovedRoundsChange(result.removedRounds);
    setNewRound('');
  };

  const handleRemoveRound = (roundNumber: number) => {
    const usage = getRoundUsage(roundNumber, lines, verseGroups);
    const result = removeRoundFromRegistry(
      roundNumber,
      DEFAULT_BATTLE_ROUNDS,
      extraRounds,
      removedRounds,
      usage
    );

    if (!result) {
      notifications.show({
        title: 'Cannot remove round',
        message: 'Unassign this round from all lines and verse groups first.',
        color: 'red',
      });
      return;
    }

    onExtraRoundsChange(result.extraRounds);
    onRemovedRoundsChange(result.removedRounds);
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Manage rounds" size="md">
      <Stack gap="md">
        <Group align="flex-end" wrap="nowrap">
          <TextInput
            label="Add round"
            placeholder="e.g. 6 or Intro"
            value={newRound}
            onChange={(event) => setNewRound(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddRound();
              }
            }}
            style={{ flex: 1 }}
          />
          <Button onClick={handleAddRound}>Add</Button>
        </Group>

        <Stack gap="xs">
          <Text size="sm" fw={600}>
            Rounds ({rounds.length})
          </Text>

          {rounds.length === 0 ? (
            <Text size="sm" c="dimmed">
              No rounds yet.
            </Text>
          ) : (
            rounds.map((roundNumber) => {
              const usage = getRoundUsage(roundNumber, lines, verseGroups);
              const inUse = isRoundInUse(usage);
              const usageLabel = [
                usage.lineCount > 0
                  ? `${usage.lineCount} line${usage.lineCount === 1 ? '' : 's'}`
                  : null,
                usage.groupCount > 0
                  ? `${usage.groupCount} group${usage.groupCount === 1 ? '' : 's'}`
                  : null,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <Group
                  key={roundNumber}
                  justify="space-between"
                  wrap="nowrap"
                  style={{
                    border: '1px solid var(--mantine-color-default-border)',
                    borderRadius: 'var(--mantine-radius-sm)',
                    padding: '8px 10px',
                  }}
                >
                  <Text size="sm" fw={500}>
                    {battleRoundShortName(roundNumber)}
                  </Text>

                  <Group gap="xs" wrap="nowrap">
                    {usageLabel ? (
                      <Badge size="sm" variant="light" color="blue">
                        {usageLabel}
                      </Badge>
                    ) : (
                      <Badge size="sm" variant="light" color="gray">
                        Unused
                      </Badge>
                    )}

                    <Tooltip
                      label={inUse ? 'Assigned to lines or verse groups' : 'Remove round'}
                      withArrow
                    >
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        size="sm"
                        aria-label={`Remove ${battleRoundName(roundNumber)}`}
                        disabled={inUse}
                        onClick={() => handleRemoveRound(roundNumber)}
                      >
                        <MdDelete size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Group>
              );
            })
          )}
        </Stack>
      </Stack>
    </Modal>
  );
}
