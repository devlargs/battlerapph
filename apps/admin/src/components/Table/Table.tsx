import { FiInfo } from 'react-icons/fi';
import { Alert, Box, Loader, ScrollArea, Table } from '@mantine/core';
import { LegacyPagination } from '@/components/LegacyPagination/LegacyPagination';
import { PageInfo } from '@/graphql/generated/types';

export interface Column<T> {
  title: string;
  accessor: keyof T | string;
  render?: (row: T) => React.ReactNode;
}

interface BasePaginatedTableProps<T> {
  columns: Column<T>[];
  data: T[];
  pageInfo?: PageInfo;
  isLoading?: boolean;
  limit: number;
  emptyMessage?: string;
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
}: PaginatedTableProps<T>) {
  const rows = data.map((row, index) => (
    <Table.Tr key={(row as { _id: string })._id || index}>
      {columns.map((col) => (
        <Table.Td key={col.accessor as string}>
          {col.render ? col.render(row) : (row[col.accessor as keyof T] as React.ReactNode)}
        </Table.Td>
      ))}
    </Table.Tr>
  ));

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return !rows.length ? (
    <Alert variant="light" color="blue" radius="xs" title="No Data" icon={<FiInfo />} mt="md">
      {emptyMessage}
    </Alert>
  ) : (
    <Box mt="md">
      <ScrollArea h="calc(100vh - 250px)">
        <Table stickyHeader highlightOnHover striped withColumnBorders>
          <Table.Thead>
            <Table.Tr>
              {columns.map((col) => (
                <Table.Th key={col.accessor as string} style={{ whiteSpace: 'nowrap' }}>
                  {col.title}
                </Table.Th>
              ))}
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
