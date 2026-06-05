import {
  ActionIcon,
  Badge,
  Box,
  Group,
  Paper,
  ScrollArea,
  Stack,
  Text,
} from '@mantine/core';
import { MdDelete, MdEdit, MdLayers } from 'react-icons/md';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';

type VerseGroupsSidebarProps = {
  lines: EditableVerseLine[];
  verseGroups: EditableVerseGroup[];
  hoveredGroupId: string | null;
  activeGroupId: string | null;
  onHoverGroup: (groupId: string | null) => void;
  onSelectGroup: (group: EditableVerseGroup) => void;
  onEditGroup: (group: EditableVerseGroup) => void;
  onDeleteGroup: (groupId: string) => void;
};

export function VerseGroupsSidebar({
  lines,
  verseGroups,
  hoveredGroupId,
  activeGroupId,
  onHoverGroup,
  onSelectGroup,
  onEditGroup,
  onDeleteGroup,
}: VerseGroupsSidebarProps) {
  return (
    <Paper
      w={300}
      radius={0}
      style={{
        borderLeft: '1px solid var(--mantine-color-default-border)',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      }}
    >
      <Box p="md" style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}>
        <Group gap="xs">
          <MdLayers size={16} />
          <Text size="sm" fw={600}>
            Verse groups ({verseGroups.length})
          </Text>
        </Group>
      </Box>

      <ScrollArea style={{ flex: 1 }} type="auto" offsetScrollbars p="md">
        {verseGroups.length === 0 ? (
          <Text size="xs" c="dimmed">
            No verse groups yet. Select consecutive lines and use Create verse group.
          </Text>
        ) : (
          <Stack gap="sm">
            {verseGroups.map((group, index) => {
              const startLineIdx = lines.findIndex((line) => line.id === group.startLineId);
              const endLineIdx = lines.findIndex((line) => line.id === group.endLineId);

              return (
                <Paper
                  key={group.id}
                  withBorder
                  p="sm"
                  radius="md"
                  onClick={() => onSelectGroup(group)}
                  onMouseEnter={() => onHoverGroup(group.id)}
                  onMouseLeave={() => onHoverGroup(null)}
                  style={{
                    cursor: 'pointer',
                    borderColor:
                      activeGroupId === group.id
                        ? 'var(--mantine-color-blue-6)'
                        : hoveredGroupId === group.id
                          ? 'var(--mantine-color-blue-5)'
                          : undefined,
                    background:
                      activeGroupId === group.id
                        ? 'light-dark(var(--mantine-color-blue-0), var(--mantine-color-dark-6))'
                        : undefined,
                  }}
                >
                  <Group justify="space-between" align="flex-start" wrap="nowrap" gap="xs">
                    <Text size="sm" fw={600} lineClamp={2} style={{ flex: 1 }}>
                      {group.label || `Group ${index + 1}`}
                    </Text>
                    <Group gap={4} wrap="nowrap">
                      <ActionIcon
                        variant="subtle"
                        size="sm"
                        aria-label={`Edit verse group ${group.label || index + 1}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onEditGroup(group);
                        }}
                      >
                        <MdEdit size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        size="sm"
                        aria-label={`Delete verse group ${group.label || index + 1}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onDeleteGroup(group.id);
                        }}
                      >
                        <MdDelete size={16} />
                      </ActionIcon>
                    </Group>
                  </Group>

                  <Group gap={6} mt={6}>
                    <Badge size="xs" variant="light">
                      {group.speaker}
                    </Badge>
                    <Badge size="xs" variant="outline">
                      R{group.roundNumber}
                    </Badge>
                    <Text size="xs" c="dimmed" ff="monospace">
                      ID {group.startLineId}–{group.endLineId}
                    </Text>
                  </Group>

                  {startLineIdx !== -1 && endLineIdx !== -1 ? (
                    <Text size="xs" c="dimmed" mt={4} ff="monospace">
                      Lines {String(startLineIdx + 1).padStart(2, '0')}–
                      {String(endLineIdx + 1).padStart(2, '0')}
                    </Text>
                  ) : null}

                  {group.explanation ? (
                    <Text size="xs" c="dimmed" mt="xs" lineClamp={3}>
                      {group.explanation}
                    </Text>
                  ) : null}

                  {group.techniques.length > 0 ? (
                    <Group gap={4} mt="xs">
                      {group.techniques.map((technique) => (
                        <Badge key={technique} size="xs" variant="dot">
                          {technique}
                        </Badge>
                      ))}
                    </Group>
                  ) : null}
                </Paper>
              );
            })}
          </Stack>
        )}
      </ScrollArea>

      <Box
        p="md"
        style={{
          borderTop: '1px solid var(--mantine-color-default-border)',
        }}
      >
        <Text size="xs" c="dimmed">
          {lines.length.toLocaleString()} synced lines
        </Text>
      </Box>
    </Paper>
  );
}
