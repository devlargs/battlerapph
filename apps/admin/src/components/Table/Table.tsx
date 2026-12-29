import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaSort, FaSortDown, FaSortUp } from 'react-icons/fa';
import { FiInfo } from 'react-icons/fi';
import {
  Alert,
  Box,
  Center,
  Group,
  Loader,
  ScrollArea,
  Table,
  Text,
  UnstyledButton,
} from '@mantine/core';
import type { PageInfo } from '@/api/client';
import { LegacyPagination } from '@/components/LegacyPagination/LegacyPagination';
import { TABLE_COLUMNS_SLOT_ID, useTableColumns } from './tableColumns';

export interface Column<T> {
  /** Names the column in the Columns panel; also its header unless `header` is set. */
  title: string;
  /** Rendered in the header cell instead of the title (a select-all checkbox, say). */
  header?: React.ReactNode;
  accessor: keyof T | string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface BasePaginatedTableProps<T> {
  columns: Column<T>[];
  data: T[];
  pageInfo?: PageInfo;
  isLoading?: boolean;
  limit: number;
  emptyMessage?: string;
  sortKey?: keyof T;
  sortDirection?: 'asc' | 'desc';
  onSort?: (sortBy: string) => void;
  /** Names the table's remembered column widths and hidden columns; defaults to its column accessors. */
  resizeKey?: string;
}

interface LegacyPaginationProps {
  useLegacyPagination: true;
  onRowsPerPageChange: (value: string | null) => void;
  onNextPage: () => void;
  onPrevPage: () => void;
}

interface ModernPaginationProps {
  useLegacyPagination?: false;
  onRowsPerPageChange?: never;
  onNextPage?: never;
  onPrevPage?: never;
}

type PaginatedTableProps<T> = BasePaginatedTableProps<T> &
  (LegacyPaginationProps | ModernPaginationProps);

export function PaginatedTable<T>({
  columns,
  data,
  pageInfo,
  isLoading = false,
  limit,
  onRowsPerPageChange,
  onNextPage,
  onPrevPage,
  emptyMessage = 'No data found.',
  useLegacyPagination,
  sortKey,
  sortDirection,
  onSort,
  resizeKey,
}: PaginatedTableProps<T>) {
  const accessors = columns.map((col) => String(col.accessor));
  const { columnsMenu, isVisible, ...resize } = useTableColumns(
    resizeKey ?? accessors.join('|'),
    columns.map((col) => ({ key: String(col.accessor), label: col.title }))
  );
  const visibleColumns = columns.filter((col) => isVisible(String(col.accessor)));

  // On a page with a PageHeader the Columns button moves into its toolbar row;
  // without one it stays in its own row above the table.
  const [toolbarSlot, setToolbarSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const slot = document.getElementById(TABLE_COLUMNS_SLOT_ID);
    if (slot !== toolbarSlot) setToolbarSlot(slot);
  });

  const rows = data.map((row, index) => (
    <Table.Tr key={(row as { id?: string }).id || index}>
      {visibleColumns.map((col) => (
        <Table.Td key={col.accessor as string}>
          {col.render ? col.render(row) : (row[col.accessor as keyof T] as React.ReactNode)}
        </Table.Td>
      ))}
    </Table.Tr>
  ));

  if (isLoading) {
    return <Loader mt="md" size="sm" data-testid="loader" />;
  }

  return !rows.length ? (
    <Alert variant="light" color="blue" radius="xs" title="No Data" icon={<FiInfo />} mt="md">
      {emptyMessage}
    </Alert>
  ) : (
    <Box mt="md">
      {toolbarSlot ? (
        createPortal(columnsMenu, toolbarSlot)
      ) : (
        <Group justify="flex-end" mb="xs">
          {columnsMenu}
        </Group>
      )}
      {/* 250px of page around the table, plus the 40px row of the Columns button. */}
      <ScrollArea h="calc(100vh - 290px)">
        <Table stickyHeader highlightOnHover striped withColumnBorders {...resize.tableProps}>
          <Table.Thead>
            <Table.Tr>
              {visibleColumns.map((col) => {
                // Every sortable column shows the same up/down glyph; on the sorted
                // column the arrow for the current direction is solid, the other dimmed.
                const ActiveArrow =
                  sortKey === col.accessor
                    ? sortDirection === 'asc'
                      ? FaSortUp
                      : FaSortDown
                    : null;

                return (
                  <Table.Th key={col.accessor as string} {...resize.thProps(String(col.accessor))}>
                    {col.header ? (
                      col.header
                    ) : col.sortable ? (
                      <UnstyledButton onClick={() => onSort?.(col.accessor as string)}>
                        <Group justify="space-between" style={{ flexWrap: 'nowrap' }}>
                          <Text fw={500} fz="sm">
                            {col.title}
                          </Text>
                          <Center pos="relative">
                            <FaSort size={12} style={ActiveArrow ? { opacity: 0.3 } : undefined} />
                            {ActiveArrow && (
                              <ActiveArrow size={12} style={{ position: 'absolute' }} />
                            )}
                          </Center>
                        </Group>
                      </UnstyledButton>
                    ) : (
                      <Text fw={500} fz="sm">
                        {col.title}
                      </Text>
                    )}
                    {resize.handle(String(col.accessor), col.title)}
                  </Table.Th>
                );
              })}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </ScrollArea>

      {useLegacyPagination && (
        <LegacyPagination
          hasNextPage={Boolean(pageInfo?.hasNextPage)}
          hasPreviousPage={Boolean(pageInfo?.hasPreviousPage)}
          onPrevPage={onPrevPage}
          onNextPage={onNextPage}
          rowsPerPage={limit}
          onRowsPerPageChange={onRowsPerPageChange}
        />
      )}
    </Box>
  );
}
