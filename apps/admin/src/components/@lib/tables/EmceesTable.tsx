import { useState } from 'react';
import { Badge, Box, Button, Flex, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllEmceesQuery,
  useDeleteEmceeMutation,
  useGetAllEmceesQuery,
} from '@/graphql/generated/types';
import { UpdateEmceeFormInput, useEmcee } from '@/store/useEmcee';
import { confirmDelete } from '@/utils/confirmDelete';

type EmceeNode = NonNullable<NonNullable<GetAllEmceesQuery['emcees']>['edges'][number]['node']>;

export function EmceesTable() {
  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setUpdateEmceeFormValues = useEmcee((e) => e.setUpdateEmceeFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllEmceesQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllEmceesQuery({
    filterInput: paginationParams,
  });

  const onNextPage = () => {
    if (pageInfo?.hasNextPage && pageInfo.endCursor) {
      setBeforeCursor(null);
      setAfterCursor(pageInfo.endCursor);
    }
  };

  const onPrevPage = () => {
    if (pageInfo?.hasPreviousPage && pageInfo.startCursor) {
      setAfterCursor(null);
      setBeforeCursor(pageInfo.startCursor);
    }
  };

  const { mutateAsync: deleteMutation } = useDeleteEmceeMutation();

  const emcees = data?.emcees ? data?.emcees.edges.map((q) => q.node) : [];
  const pageInfo = data?.emcees.pageInfo;

  const onUpdate = (emcee: Omit<UpdateEmceeFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEmceeFormValues(emcee);
  };

  const columns: Column<EmceeNode>[] = [
    { title: 'Alias', accessor: 'alias' },
    { title: 'First Name', accessor: 'first_name' },
    { title: 'Last Name', accessor: 'last_name' },
    {
      title: 'Accolades',
      accessor: 'accolades',
      render: (row) => (
        <Box style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {row.accolades.map((accolade, index) => (
            <Badge key={index} size="sm">
              {accolade}
            </Badge>
          ))}
        </Box>
      ),
    },
    { title: 'Short Description', accessor: 'short_description' },
    { title: 'Long Description', accessor: 'long_description' },
    {
      title: 'Other Aliases',
      accessor: 'other_aliases',
      render: (row) => row.other_aliases?.join(', ') || 'N/A',
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
    },
    {
      title: 'Record',
      accessor: 'record',
      render: (row) => {
        return (
          <Flex align="center" gap="0.5rem">
            <Badge color="green" radius={0}>
              {row.wins} W
            </Badge>
            <Badge color="red" radius={0}>
              {row.losses} L
            </Badge>
            <Badge color="blue" radius={0}>
              {row.win_rate} WR%
            </Badge>
          </Flex>
        );
      },
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() => confirmDelete({ name: 'Emcee', id: row._id, deleteMutation, queryKey })}
          >
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
        </Box>
      ),
    },
  ];

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <PaginatedTable
      columns={columns}
      data={emcees}
      pageInfo={pageInfo}
      isLoading={isLoading}
      limit={limit}
      onRowsPerPageChange={(e) => {
        if (e) {
          setAfterCursor(null);
          setBeforeCursor(null);
          setLimit(+e);
        }
      }}
      onNextPage={onNextPage}
      onPrevPage={onPrevPage}
      emptyMessage="No emcees found."
    />
  );
}
