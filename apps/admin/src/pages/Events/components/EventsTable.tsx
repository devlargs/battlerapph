import dayjs from 'dayjs';
import { useEffect } from 'react';
import { Badge, Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import {
  GetEventsQuery,
  useDeleteEventMutation,
  useGetEventsQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { EventSortBy, useEvent } from '../store/useEvent';

type EventNode = NonNullable<NonNullable<GetEventsQuery['events']>['edges'][number]['node']>;

export function EventsTable() {
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const setUpdateEventFormValues = useEvent((e) => e.setUpdateEventFormValues);
  const searchText = useEvent((e) => e.searchValue);
  const limit = useEvent((e) => e.limit);
  const page = useEvent((e) => e.page);
  const sortBy = useEvent((e) => e.sortBy);
  const sortOrder = useEvent((e) => e.sortOrder);
  const setPage = useEvent((e) => e.setPage);
  const setSortBy = useEvent((e) => e.setSortBy);
  const setSortOrder = useEvent((e) => e.setSortOrder);
  const isCompleteFilter = useEvent((e) => e.isCompleteFilter);

  const queryKey = useGetEventsQuery.getKey();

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

  const { data, isLoading, isFetching } = useGetEventsQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteEventMutation();

  const events = data?.events ? data?.events.edges.map((q) => q.node) : [];
  const pageInfo = data?.events.pageInfo;

  const onUpdate = (event: EventNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEventFormValues({
      _id: event._id,
      name: event.name,
      date: event.date,
      location: event.location?._id || '',
      imageSource: event.imageSource || '',
      isComplete: event.isComplete,
    });
  };

  const columns: Column<EventNode>[] = [
    {
      title: 'Name',
      accessor: 'name',
      sortable: true,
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
      title: 'League',
      accessor: 'league',
      render: (row) => row.league?.name || 'N/A',
    },
    {
      title: 'Location',
      accessor: 'location',
      render: (row) => row.location?.name || 'N/A',
    },
    {
      title: 'Date',
      accessor: 'date',
      sortable: true,
      render: (row) => dayjs(row.date).format(DATE_FORMAT),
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
          <Button
            size="compact-xs"
            color="red"
            onClick={() =>
              confirmDelete({
                name: 'Event',
                id: row._id,
                deleteMutation,
                queryKey,
                successCallback: async () => await revalidateWebsite(['/', '/events']),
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
          data={events}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Create your first event to get started."
          sortKey={sortBy as keyof EventNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as EventSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {events.length && !isLoading && !isFetching ? (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}
    </>
  );
}
