import { useState } from 'react';
import { Badge, Box, Button, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllEmceesQuery,
  useDeleteEmceeMutation,
  useGetAllEmceesQuery,
} from '@/graphql/generated/types';
import { UpdateEmceeFormInput, useEmcee } from '@/store/useEmcee';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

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

  const { mutateAsync } = useDeleteEmceeMutation();

  const emcees = data?.emcees ? data?.emcees.edges.map((q) => q.node) : [];
  const pageInfo = data?.emcees.pageInfo;

  const openDeleteEmceeModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Emcee',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this emcee? This action is destructive and irreversible.
        </Text>
      ),
      labels: { confirm: 'Confirm', cancel: 'Discard' },
      confirmProps: { color: 'red' },
      closeOnConfirm: false,
      onConfirm: async () => {
        try {
          const data = await mutateAsync({
            id,
          });

          if (data.deleteEmcee) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('Emcee deleted successfully');
            modals.closeAll();
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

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
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button size="compact-xs" color="red" onClick={() => openDeleteEmceeModal(row._id)}>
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
