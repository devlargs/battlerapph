import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import {
  GetAllEventsQuery,
  useDeleteEventMutation,
  useGetAllEventsQuery,
} from '@/graphql/generated/types';
import { useEvent } from '@/store/useEvent';
import { confirmDelete } from '@/utils/confirmDelete';

type EventNode = NonNullable<NonNullable<GetAllEventsQuery['events']>['edges'][number]['node']>;

export function EventsTable() {
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const setUpdateEventFormValues = useEvent((e) => e.setUpdateEventFormValues);
  const searchText = useEvent((e) => e.searchValue);

  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllEventsQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : {
        first: limit,
        ...(afterCursor ? { after: afterCursor } : {}),
        ...(searchText ? { queryField: 'name', searchText } : {}),
      };

  const { data, isLoading, isFetching } = useGetAllEventsQuery({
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
            onClick={() => confirmDelete({ name: 'Event', id: row._id, deleteMutation, queryKey })}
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
      useLegacyPagination
    />
  );
}
