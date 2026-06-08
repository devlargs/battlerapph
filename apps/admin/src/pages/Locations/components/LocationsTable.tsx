import { useEffect } from 'react';
import { Badge, Box, Button, Loader, Popover, Text, Tooltip } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetLocationsQuery,
  useDeleteLocationMutation,
  useGetLocationsQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { UpdateLocationFormInput, useLocation } from '../store/useLocation';

type LocationNode = NonNullable<
  NonNullable<GetLocationsQuery['locations']>['edges'][number]['node']
>;

export function LocationsTable() {
  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setUpdateLocationFormValues = useLocation((e) => e.setUpdateLocationFormValues);
  const searchText = useLocation((e) => e.searchValue);
  const limit = useLocation((e) => e.limit);
  const page = useLocation((e) => e.page);
  const sortBy = useLocation((e) => e.sortBy);
  const sortOrder = useLocation((e) => e.sortOrder);
  const setPage = useLocation((e) => e.setPage);
  const setSortBy = useLocation((e) => e.setSortBy);
  const setSortOrder = useLocation((e) => e.setSortOrder);
  const isCompleteFilter = useLocation((e) => e.isCompleteFilter);

  const queryKey = useGetLocationsQuery.getKey();

  const filters = {
    limit,
    page,
    ...(searchText && {
      name: {
        contains: searchText,
      },
    }),
    ...(isCompleteFilter !== undefined && { isComplete: isCompleteFilter }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetLocationsQuery({
    filters,
  });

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
      sortable: true,
      render: (row) => (
        <Text size="sm" style={{ whiteSpace: 'nowrap' }}>
          {row.name}
        </Text>
      ),
    },
    {
      title: 'Complete',
      accessor: 'isComplete',
      render: (row) => (
        <Badge color={row.isComplete ? 'green' : 'gray'} size="sm">
          {row.isComplete ? 'Yes' : 'No'}
        </Badge>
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
              confirmDelete({
                name: 'Location',
                id: row._id,
                deleteMutation,
                queryKey,
                successCallback: async () => await revalidateWebsite(['/', '/locations']),
              })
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

  useEffect(() => setPage(1), [searchText, isCompleteFilter]);

  const totalPages = pageInfo?.totalPages || 0;

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={locations}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Create your first location to get started."
          sortKey={sortBy as keyof LocationNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {locations.length && !isLoading && !isFetching ? (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}
    </>
  );
}
