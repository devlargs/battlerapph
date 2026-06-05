import { useMemo, useState } from 'react';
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
import { MdDelete } from 'react-icons/md';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import {
  addSpeakerToRegistry,
  buildSpeakerPool,
  getSpeakerUsage,
  isSpeakerInUse,
  removeSpeakerFromRegistry,
} from '@/pages/Verses/lib/verse-speakers';

type SpeakersManagerModalProps = {
  opened: boolean;
  onClose: () => void;
  emceeAliases: string[];
  extraSpeakers: string[];
  removedSpeakers: string[];
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  onExtraSpeakersChange: (speakers: string[]) => void;
  onRemovedSpeakersChange: (speakers: string[]) => void;
};

export function SpeakersManagerModal({
  opened,
  onClose,
  emceeAliases,
  extraSpeakers,
  removedSpeakers,
  lines,
  verseGroups,
  onExtraSpeakersChange,
  onRemovedSpeakersChange,
}: SpeakersManagerModalProps) {
  const [newSpeakerName, setNewSpeakerName] = useState('');

  const speakers = useMemo(
    () =>
      buildSpeakerPool(emceeAliases, extraSpeakers, removedSpeakers, lines, verseGroups),
    [emceeAliases, extraSpeakers, lines, removedSpeakers, verseGroups],
  );

  const handleAddSpeaker = () => {
    const result = addSpeakerToRegistry(
      newSpeakerName,
      speakers,
      extraSpeakers,
      removedSpeakers,
    );

    if (!result) {
      notifications.show({
        title: 'Could not add speaker',
        message: 'Enter a unique speaker name.',
        color: 'red',
      });
      return;
    }

    onExtraSpeakersChange(result.extraSpeakers);
    onRemovedSpeakersChange(result.removedSpeakers);
    setNewSpeakerName('');
  };

  const handleRemoveSpeaker = (speaker: string) => {
    const usage = getSpeakerUsage(speaker, lines, verseGroups);
    const result = removeSpeakerFromRegistry(
      speaker,
      emceeAliases,
      extraSpeakers,
      removedSpeakers,
      usage,
    );

    if (!result) {
      notifications.show({
        title: 'Cannot remove speaker',
        message: 'Unassign this speaker from all lines and verse groups first.',
        color: 'red',
      });
      return;
    }

    onExtraSpeakersChange(result.extraSpeakers);
    onRemovedSpeakersChange(result.removedSpeakers);
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Manage speakers" size="md">
      <Stack gap="md">
        <Group align="flex-end" wrap="nowrap">
          <TextInput
            label="Add speaker"
            placeholder="e.g. Guest emcee"
            value={newSpeakerName}
            onChange={(event) => setNewSpeakerName(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddSpeaker();
              }
            }}
            style={{ flex: 1 }}
          />
          <Button onClick={handleAddSpeaker}>Add</Button>
        </Group>

        <Stack gap="xs">
          <Text size="sm" fw={600}>
            Speakers ({speakers.length})
          </Text>

          {speakers.length === 0 ? (
            <Text size="sm" c="dimmed">
              No speakers yet.
            </Text>
          ) : (
            speakers.map((speaker) => {
              const usage = getSpeakerUsage(speaker, lines, verseGroups);
              const inUse = isSpeakerInUse(usage);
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
                  key={speaker}
                  justify="space-between"
                  wrap="nowrap"
                  style={{
                    border: '1px solid var(--mantine-color-default-border)',
                    borderRadius: 'var(--mantine-radius-sm)',
                    padding: '8px 10px',
                  }}
                >
                  <Text size="sm" fw={500}>
                    {speaker}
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
                      label={
                        inUse
                          ? 'Assigned to lines or verse groups'
                          : 'Remove speaker'
                      }
                      withArrow
                    >
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        size="sm"
                        aria-label={`Remove ${speaker}`}
                        disabled={inUse}
                        onClick={() => handleRemoveSpeaker(speaker)}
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
