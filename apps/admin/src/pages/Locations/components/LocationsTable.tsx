import { useEffect } from 'react';
import { isMapEmbedUrl } from '@battlerapph/utils';
import { Box, Button, Loader, Popover, Text, Tooltip } from '@mantine/core';
import {
  useDeleteLocation,
  useLocationsQuery,
  type Location,
  type LocationSortBy,
} from '@/api/locations';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { confirmDelete } from '@/utils/confirmDelete';
import { UpdateLocationFormInput, useLocation } from '../store/useLocation';

type LocationNode = Location;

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

  const { data, isLoading, isFetching } = useLocationsQuery({
    page,
    limit,
    search: searchText || undefined,
    isComplete: isCompleteFilter,
    sortBy,
    sortOrder,
  });

  const { mutateAsync: deleteMutation } = useDeleteLocation();

  const locations = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (loc: LocationNode) => {
    const values: UpdateLocationFormInput = {
      id: loc.id,
      name: loc.name,
      address: loc.address ?? '',
      imageSource: loc.imageSource ?? '',
      image: loc.image,
      phone: loc.phone ?? '',
      email: loc.email ?? '',
      googleEmbedUrl: loc.googleEmbedUrl ?? '',
      googleMapsUrl: loc.googleMapsUrl ?? '',
      province: loc.province ?? '',
      isComplete: loc.isComplete,
    };
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLocationFormValues(values);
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
      render: (row) => row.createdBy?.email,
    },
    {
      title: 'Updated By',
      accessor: 'updatedBy',
      render: (row) => row.updatedBy?.email,
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
    },
    {
      title: 'Map',
      accessor: 'googleEmbedUrl',
      render: (row) =>
        isMapEmbedUrl(row.googleEmbedUrl) ? (
          <Popover width={200} withArrow shadow="md">
            <Popover.Target>
              <Button size="compact-xs">View Map</Button>
            </Popover.Target>
            <Popover.Dropdown style={{ width: 'auto' }}>
              <iframe
                src={row.googleEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={row.id}
              />
            </Popover.Dropdown>
          </Popover>
        ) : null,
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
                id: row.id,
                deleteMutation,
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
            setSortBy(key as LocationSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {locations.length && !isLoading && !isFetching ? (
        <PaginationControls
          total={totalPages}
          value={page}
          onChange={setPage}
          totalResults={pageInfo?.totalCount ?? 0}
        />
      ) : null}
    </>
  );
}
