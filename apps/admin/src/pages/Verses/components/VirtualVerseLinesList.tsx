import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Box, Checkbox, Table, Text } from '@mantine/core';
import {
  VERSE_LINE_ROW_HEIGHT,
  VERSE_LINE_TIME_COLUMN_WIDTH,
  VerseLineRow,
} from '@/pages/Verses/components/VerseLineRow';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type VirtualVerseLinesListProps = {
  lines: EditableVerseLine[];
  selectedIds: Set<number>;
  allVisibleSelected: boolean;
  someVisibleSelected: boolean;
  onToggleSelectAllVisible: () => void;
  onToggleSelect: (lineId: number) => void;
  onUpdate: (lineId: number, patch: Partial<EditableVerseLine>) => void;
  onDelete: (lineId: number) => void;
};

export function VirtualVerseLinesList({
  lines,
  selectedIds,
  allVisibleSelected,
  someVisibleSelected,
  onToggleSelectAllVisible,
  onToggleSelect,
  onUpdate,
  onDelete,
}: VirtualVerseLinesListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: lines.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => VERSE_LINE_ROW_HEIGHT,
    overscan: 12,
  });

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        minWidth: 0,
      }}
    >
      <Table withTableBorder layout="fixed" styles={{ table: { tableLayout: 'fixed' } }}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th w={40}>
              <Checkbox
                checked={allVisibleSelected}
                indeterminate={someVisibleSelected}
                onChange={onToggleSelectAllVisible}
                aria-label="Select all visible lines"
              />
            </Table.Th>
            <Table.Th w={48}>ID</Table.Th>
            <Table.Th w={VERSE_LINE_TIME_COLUMN_WIDTH}>Time</Table.Th>
            <Table.Th w={64}>Round</Table.Th>
            <Table.Th w={160}>Speaker</Table.Th>
            <Table.Th>Text</Table.Th>
            <Table.Th w={40} />
          </Table.Tr>
        </Table.Thead>
      </Table>

      <Box
        ref={scrollRef}
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          contain: 'strict',
          border: '1px solid var(--mantine-color-default-border)',
          borderTop: 0,
        }}
      >
        {lines.length === 0 ? (
          <Text ta="center" py="xl" c="dimmed">
            No lines to display.
          </Text>
        ) : (
          <Box
            style={{
              height: virtualizer.getTotalSize(),
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualItems.map((virtualRow) => {
              const line = lines[virtualRow.index];
              return (
                <Box
                  key={line.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <VerseLineRow
                    line={line}
                    selected={selectedIds.has(line.id)}
                    onToggleSelect={onToggleSelect}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                  />
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
}
