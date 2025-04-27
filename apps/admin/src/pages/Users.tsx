import React, { useState } from 'react';
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { Badge, Checkbox, Group, Pagination, ScrollArea, Select, Table, Text } from '@mantine/core';
import { useGetAllUsersQuery } from '@/graphql/generated/types';

type UsersProps = {
  emailAddress: string;
  firstName?: string | null;
  lastName?: string | null;
  role: string;
  username?: string | null;
};

const getColumns = (): ColumnDef<UsersProps>[] => [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <Checkbox checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} />
    ),
  },
  {
    accessorKey: 'emailAddress',
    header: 'Email',
    cell: (info) => <Text truncate>{info.getValue() as string}</Text>,
  },
  {
    accessorKey: 'firstName', // ✅ fixed typo here
    header: 'First Name',
    cell: (info) => <Text truncate>{info.getValue() as string}</Text>,
  },
  {
    accessorKey: 'lastName',
    header: 'Last Name',
    cell: (info) => <Text truncate>{info.getValue() as string}</Text>,
  },
  {
    accessorKey: 'username',
    header: 'Username',
    cell: (info) => <Text truncate>{info.getValue() as string}</Text>,
  },
  {
    accessorKey: 'role',
    header: 'Role',
    cell: ({ row }) => (
      <Badge variant="light" color="blue" radius="sm">
        {row.original.role}
      </Badge>
    ),
  },
];

export function Users() {
  const [pageIndex, setPageIndex] = useState(0);
  const { data } = useGetAllUsersQuery();
  const users = data?.users ? data?.users.edges.map((q) => q.node) : [];
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [visibility, setVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});
  const columns = React.useMemo(getColumns, []);

  const table = useReactTable({
    data: users,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility: visibility,
      rowSelection,
      pagination: {
        pageIndex,
        pageSize: 5, // <-- default page size
      },
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: (updater) => {
      const newState =
        typeof updater === 'function' ? updater({ pageIndex, pageSize: 5 }) : updater;
      setPageIndex(newState.pageIndex);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <ScrollArea>
      <Table highlightOnHover withTableBorder striped verticalSpacing="sm">
        <Table.Thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <Table.Tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <Table.Th key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </Table.Th>
              ))}
            </Table.Tr>
          ))}
        </Table.Thead>
        <Table.Tbody>
          {table.getRowModel().rows.map((row) => (
            <Table.Tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
              ))}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      <Group justify="space-between" mt="md">
        <Select
          data={['5', '10', '20']}
          value={String(table.getState().pagination.pageSize)}
          // onChange={(value) => {
          //   if (value) table.setPageSize(Number(value));
          // }}
          placeholder="Rows per page"
          size="xs"
          w={100}
        />

        <Pagination
          total={table.getPageCount()}
          value={table.getState().pagination.pageIndex + 1}
          onChange={(page) => table.setPageIndex(page - 1)}
          size="sm"
        />
      </Group>
    </ScrollArea>
  );
}
