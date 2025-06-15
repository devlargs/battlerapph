import { useEffect, useState } from 'react';
import { Box, Button, Loader, Popover, Text, Tooltip } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllLocationsQuery,
  useDeleteLocationMutation,
  useGetAllLocationsQuery,
} from '@/graphql/generated/types';
import { UpdateLocationFormInput, useLocation } from '@/store/useLocation';
import { confirmDelete } from '@/utils/confirmDelete';

type LocationNode = NonNullable<
  NonNullable<GetAllLocationsQuery['locations']>['edges'][number]['node']
>;

export function LocationsTable() {
  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setUpdateLocationFormValues = useLocation((e) => e.setUpdateLocationFormValues);
  const searchText = useLocation((e) => e.searchValue);

  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllLocationsQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : {
        first: limit,
        ...(afterCursor ? { after: afterCursor } : {}),
        ...(searchText ? { queryField: 'name', searchText } : {}),
      };

  const { data, isLoading, isFetching } = useGetAllLocationsQuery({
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

  const { mutateAsync: deleteMutation } = useDeleteLocationMutation();

  const locations = data?.locations ? data?.locations.edges.map((q) => q.node) : [];
  const pageInfo = data?.locations.pageInfo;

  const onUpdate = (loc: Omit<UpdateLocationFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLocationFormValues(loc);
  };

  const columns: Column<LocationNode>[] = [
    {
      title: 'Name',
      accessor: 'name',
      render: (row) => (
        <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
          {row.name}
        </Text>
      ),
    },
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
    {
      title: 'Phone',
      accessor: 'phone',
      render: (row) => (
        <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
          {row.phone}
        </Text>
      ),
    },
    { title: 'Email', accessor: 'email' },
    {
      title: 'Province',
      accessor: 'province',
      render: (row) => (
        <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
          {row.province}
        </Text>
      ),
    },
    {
      title: 'Region',
      accessor: 'region',
      render: (row) => (
        <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
          {row.region}
        </Text>
      ),
    },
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
      title: 'Google Embed URL',
      accessor: 'googleEmbedUrl',
      render: (row) => (
        <Popover width={200} withArrow shadow="md">
          <Popover.Target>
            <Button size="compact-xs">View Map</Button>
          </Popover.Target>
          <Popover.Dropdown style={{ width: 'auto' }}>
            <iframe
              src={row.googleEmbedUrl!}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={row._id}
            />
          </Popover.Dropdown>
        </Popover>
      ),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() =>
              confirmDelete({ name: 'Location', id: row._id, deleteMutation, queryKey })
            }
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

  useEffect(() => {
    setAfterCursor(null);
    setBeforeCursor(null);
  }, [searchText]);

  if (isLoading || (searchText && isFetching)) {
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
      useLegacyPagination
    />
  );
}
