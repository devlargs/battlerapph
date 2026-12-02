import { memo } from 'react';
import { MdDelete } from 'react-icons/md';
import { ActionIcon, Checkbox, Group, NumberInput, Text, TextInput } from '@mantine/core';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';
import { formatTimestamp } from '@/utils/formatTimestamp';

export const VERSE_LINE_ROW_HEIGHT = 44;
export const VERSE_LINE_TIME_COLUMN_WIDTH = 120;

type VerseLineRowProps = {
  line: EditableVerseLine;
  selected: boolean;
  onToggleSelect: (lineId: number) => void;
  onUpdate: (lineId: number, patch: Partial<EditableVerseLine>) => void;
  onDelete: (lineId: number) => void;
};

// A named function keeps the component's display name in React DevTools.
// eslint-disable-next-line prefer-arrow-callback
export const VerseLineRow = memo(function VerseLineRow({
  line,
  selected,
  onToggleSelect,
  onUpdate,
  onDelete,
}: VerseLineRowProps) {
  return (
    <div
      className="verse-line-row"
      style={{
        display: 'grid',
        gridTemplateColumns: `40px 48px ${VERSE_LINE_TIME_COLUMN_WIDTH}px 64px 160px 1fr 40px`,
        alignItems: 'center',
        gap: 8,
        height: VERSE_LINE_ROW_HEIGHT,
        padding: '0 8px',
        borderBottom: '1px solid var(--mantine-color-default-border)',
      }}
    >
      <Checkbox
        checked={selected}
        onChange={() => onToggleSelect(line.id)}
        aria-label={`Select line ${line.id}`}
      />
      <Text size="xs" c="dimmed">
        {line.id}
      </Text>
      <Group gap={6} wrap="nowrap" align="center">
        <NumberInput
          size="xs"
          min={0}
          w={56}
          value={line.timestamp}
          onChange={(value) =>
            onUpdate(line.id, {
              timestamp: typeof value === 'number' ? value : 0,
            })
          }
        />
        <Text size="xs" c="dimmed" ff="monospace">
          {formatTimestamp(line.timestamp)}
        </Text>
      </Group>
      <NumberInput
        size="xs"
        min={1}
        value={line.roundNumber ?? ''}
        onChange={(value) =>
          onUpdate(line.id, {
            roundNumber: value === '' || value === null ? null : Number(value),
          })
        }
      />
      <TextInput
        size="xs"
        value={line.speaker}
        onChange={(event) => onUpdate(line.id, { speaker: event.currentTarget.value })}
      />
      <TextInput
        size="xs"
        value={line.text}
        title={line.text}
        onChange={(event) => onUpdate(line.id, { text: event.currentTarget.value })}
      />
      <ActionIcon
        variant="subtle"
        color="red"
        size="sm"
        aria-label="Delete line"
        onClick={() => onDelete(line.id)}
      >
        <MdDelete size={16} />
      </ActionIcon>
    </div>
  );
});
