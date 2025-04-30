import { useState } from 'react';
import { Box, Button, Loader, Text, Tooltip } from '@mantine/core';
import { modals } from '@mantine/modals';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllLocationsQuery,
  useDeleteLocationMutation,
  useGetAllLocationsQuery,
} from '@/graphql/generated/types';
import { UpdateLocationFormInput, useLocation } from '@/store/useLocation';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

type LocationNode = NonNullable<
  NonNullable<GetAllLocationsQuery['locations']>['edges'][number]['node']
>;

export function LocationsTable() {
  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setUpdateLocationFormValues = useLocation((e) => e.setUpdateLocationFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllLocationsQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllLocationsQuery({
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

  const { mutateAsync } = useDeleteLocationMutation();

  const locations = data?.locations ? data?.locations.edges.map((q) => q.node) : [];
  const pageInfo = data?.locations.pageInfo;

  const openDeleteLocationModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Location',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this location? This action is destructive and
          irreversible.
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

          if (data.deleteLocation) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('Location deleted successfully');
            modals.closeAll();
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

  const onUpdate = (loc: Omit<UpdateLocationFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLocationFormValues(loc);
  };

  const columns: Column<LocationNode>[] = [
    { title: 'Name', accessor: 'name' },
    {
      title: 'Address',
      accessor: 'address',
      render: (row) => (
        <Tooltip label={row.address} withArrow>
          <Text truncate w={250} style={{ fontSize: '14px', cursor: 'default' }}>
            {row.address}
          </Text>
        </Tooltip>
      ),
    },
    { title: 'Latitude', accessor: 'latitude' },
    { title: 'Longitude', accessor: 'longitude' },
    {
      title: 'Created By',
      accessor: 'createdBy',
      render: (row) => row.createdBy?.emailAddress,
    },
    {
      title: 'Updated By',
      accessor: 'updatedBy',
      render: (row) => row.updatedBy?.emailAddress,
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
          <Button size="compact-xs" color="red" onClick={() => openDeleteLocationModal(row._id)}>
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
      data={locations}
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
      emptyMessage="Create your first location to get started."
    />
  );
}
