import dayjs from 'dayjs';
import { useEffect } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { useDeleteEvent, useEventsQuery, type Event } from '@/api/events';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import { confirmDelete } from '@/utils/confirmDelete';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { EventSortBy, useEvent } from '../store/useEvent';

type EventNode = Event;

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

  const { data, isLoading, isFetching } = useEventsQuery({
    page,
    limit,
    search: searchText || undefined,
    isComplete: isCompleteFilter,
    sortBy,
    sortOrder,
  });

  const { mutateAsync: deleteMutation } = useDeleteEvent();

  const events = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (event: EventNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEventFormValues({
      id: event.id,
      name: event.name,
      date: event.date ?? '',
      location: event.location?.id || '',
      imageSource: event.imageSource || '',
      image: event.image,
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
                id: row.id,
                deleteMutation,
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
