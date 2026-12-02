import {
  ActionIcon,
  Box,
  Button,
  Group,
  MultiSelect,
  NumberInput,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { MdAdd, MdDelete } from 'react-icons/md';
import {
  createEmptyVerseGroup,
  type EditableVerseGroup,
} from '@/pages/Verses/lib/verse-groups';
import {
  useTechniqueOptions,
  withSelectedTechniqueOptions,
} from '@/pages/Verses/lib/useTechniqueOptions';

type VerseGroupsEditorProps = {
  groups: EditableVerseGroup[];
  speakerOptions: { value: string; label: string }[];
  onChange: (groups: EditableVerseGroup[]) => void;
};

export function VerseGroupsEditor({
  groups,
  speakerOptions,
  onChange,
}: VerseGroupsEditorProps) {
  const { options: techniqueOptions } = useTechniqueOptions();

  const updateGroup = (index: number, patch: Partial<EditableVerseGroup>) => {
    onChange(
      groups.map((group, groupIndex) =>
        groupIndex === index ? { ...group, ...patch } : group,
      ),
    );
  };

  const removeGroup = (index: number) => {
    onChange(groups.filter((_, groupIndex) => groupIndex !== index));
  };

  const addGroup = () => {
    onChange([...groups, createEmptyVerseGroup()]);
  };

  return (
    <Stack gap="sm">
      <Group justify="space-between" align="center">
        <Text size="sm" fw={600}>
          Verse groups {groups.length > 0 ? `(${groups.length})` : ''}
        </Text>
        <Button
          size="compact-xs"
          variant="light"
          leftSection={<MdAdd size={14} />}
          onClick={addGroup}
        >
          Add group
        </Button>
      </Group>

      {groups.length === 0 ? (
        <Text size="xs" c="dimmed">
          Annotate schemes and punchline sequences using line id ranges.
        </Text>
      ) : null}

      {groups.map((group, index) => (
        <Box
          key={group.id}
          p="sm"
          style={{
            border: '1px solid var(--mantine-color-default-border)',
            borderRadius: 'var(--mantine-radius-sm)',
          }}
        >
          <Group justify="space-between" mb="xs">
            <Text size="xs" fw={600}>
              Group {index + 1}
            </Text>
            <ActionIcon
              variant="subtle"
              color="red"
              size="sm"
              aria-label={`Delete verse group ${index + 1}`}
              onClick={() => removeGroup(index)}
            >
              <MdDelete size={16} />
            </ActionIcon>
          </Group>

          <Stack gap="xs">
            <Group grow align="flex-end">
              <NumberInput
                label="Round"
                min={1}
                value={group.roundNumber}
                onChange={(value) =>
                  updateGroup(index, {
                    roundNumber:
                      typeof value === 'number' && !Number.isNaN(value) ? value : 1,
                  })
                }
              />
              <Select
                label="Speaker"
                placeholder="Pick speaker"
                data={speakerOptions}
                value={group.speaker || null}
                searchable
                onChange={(value) => updateGroup(index, { speaker: value ?? '' })}
              />
            </Group>

            <Group grow align="flex-end">
              <NumberInput
                label="Start line ID"
                min={0}
                value={group.startLineId}
                onChange={(value) =>
                  updateGroup(index, {
                    startLineId: typeof value === 'number' ? value : 0,
                  })
                }
              />
              <NumberInput
                label="End line ID"
                min={0}
                value={group.endLineId}
                onChange={(value) =>
                  updateGroup(index, {
                    endLineId: typeof value === 'number' ? value : 0,
                  })
                }
              />
            </Group>

            <TextInput
              label="Label"
              placeholder="Baliktaran flip"
              value={group.label}
              onChange={(event) =>
                updateGroup(index, { label: event.currentTarget.value })
              }
            />

            <Textarea
              label="Explanation"
              minRows={2}
              autosize
              value={group.explanation}
              onChange={(event) =>
                updateGroup(index, { explanation: event.currentTarget.value })
              }
            />

            <MultiSelect
              label="Techniques"
              data={withSelectedTechniqueOptions(
                techniqueOptions,
                group.techniques,
              )}
              value={group.techniques}
              searchable
              clearable
              onChange={(value) =>
                updateGroup(index, { techniques: value })
              }
            />
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}
