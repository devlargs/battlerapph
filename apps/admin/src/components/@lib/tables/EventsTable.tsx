import dayjs from 'dayjs';
import { useState } from 'react';
import { Box, Button, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import {
  GetAllEventsQuery,
  useDeleteEventMutation,
  useGetAllEventsQuery,
} from '@/graphql/generated/types';
import { useEvent } from '@/store/useEvent';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

type EventNode = NonNullable<NonNullable<GetAllEventsQuery['events']>['edges'][number]['node']>;

export function EventsTable() {
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const setUpdateEventFormValues = useEvent((e) => e.setUpdateEventFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllEventsQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllEventsQuery({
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

  const { mutateAsync } = useDeleteEventMutation();

  const events = data?.events ? data?.events.edges.map((q) => q.node) : [];
  const pageInfo = data?.events.pageInfo;

  const openDeleteEventModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Event',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this event? This action is destructive and irreversible.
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

          if (data.deleteEvent) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('Event deleted successfully');
            modals.closeAll();
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

  const onUpdate = (event: EventNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEventFormValues({
      _id: event._id,
      name: event.name,
      date: event.date,
      league: event.league?._id || '',
      location: event.location?._id || '',
      image: event.image || '',
    });
  };

  const columns: Column<EventNode>[] = [
    { title: 'Name', accessor: 'name' },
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
      render: (row) => row.date.map((date) => dayjs(date).format(DATE_FORMAT)).join(', '),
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
          <Button size="compact-xs" color="red" onClick={() => openDeleteEventModal(row._id)}>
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
      data={events}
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
      emptyMessage="Create your first event to get started."
    />
  );
}
