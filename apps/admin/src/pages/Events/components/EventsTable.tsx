import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { useDeleteEvent, useEventsQuery, type Event } from '@/api/events';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { AddBattlesModal } from '@/pages/Battles/components/AddBattlesModal';
import { confirmDelete } from '@/utils/confirmDelete';
import { EventSortBy, useEvent } from '../store/useEvent';
import { EventBattlesModal } from './EventBattlesModal';

type EventNode = Event;

export function EventsTable() {
  const [battlesModal, setBattlesModal] = useState({ opened: false, eventId: '', eventName: '' });
  const [addBattles, setAddBattles] = useState({ opened: false, eventId: '' });
  const isSuperadmin = useCurrentUserRole() === 'superadmin';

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
  const noMainEventFilter = useEvent((e) => e.noMainEventFilter);
  const videoStatusFilter = useEvent((e) => e.videoStatusFilter);

  const { data, isLoading, isFetching } = useEventsQuery({
    page,
    limit,
    search: searchText || undefined,
    isComplete: isCompleteFilter,
    noMainEvent: noMainEventFilter || undefined,
    videoStatuses: videoStatusFilter.length ? videoStatusFilter : undefined,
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
      league: event.league?.id || '',
      location: event.location?.id || '',
      imageSource: event.imageSource || '',
      image: event.image,
      isComplete: event.isComplete,
      note: event.note ?? '',
      youtubePlaylistUrl: event.youtubePlaylistUrl ?? '',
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
      title: 'Main Event',
      accessor: 'mainEvent',
      render: (row) => row.mainEvent?.name || 'N/A',
    },
    {
      title: 'Battles',
      accessor: 'battleCount',
      render: (row) => row.battleCount ?? 0,
    },
    {
      title: 'Videos',
      accessor: 'videoCount',
      render: (row) => `${row.videoCount ?? 0}/${row.battleCount ?? 0}`,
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
              })
            }
          >
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
          <Button
            size="compact-xs"
            onClick={() => setBattlesModal({ opened: true, eventId: row.id, eventName: row.name })}
          >
            View battles
          </Button>
          {isSuperadmin && (
            <Button
              size="compact-xs"
              variant="light"
              onClick={() => setAddBattles({ opened: true, eventId: row.id })}
            >
              Add battles
            </Button>
          )}
        </Box>
      ),
    },
  ];

  useEffect(() => setPage(1), [searchText, isCompleteFilter, noMainEventFilter, videoStatusFilter]);

  const totalPages = pageInfo?.totalPages || 0;

  return (
    <>
      <EventBattlesModal
        {...battlesModal}
        onClose={() => setBattlesModal((current) => ({ ...current, opened: false }))}
      />
      {isSuperadmin && (
        <AddBattlesModal
          {...addBattles}
          onClose={() => setAddBattles((current) => ({ ...current, opened: false }))}
        />
      )}
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={events}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage={
            noMainEventFilter || videoStatusFilter.length
              ? 'No events match your filters.'
              : 'Create your first event to get started.'
          }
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
