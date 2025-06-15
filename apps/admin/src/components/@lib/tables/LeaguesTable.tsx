import { useEffect, useState } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllLeaguesQuery,
  useDeleteLeagueMutation,
  useGetAllLeaguesQuery,
} from '@/graphql/generated/types';
import { UpdateLeagueFormInput, useLeague } from '@/store/useLeague';
import { confirmDelete } from '@/utils/confirmDelete';

type LeagueNode = NonNullable<NonNullable<GetAllLeaguesQuery['leagues']>['edges'][number]['node']>;

export function LeaguesTable() {
  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);
  const setUpdateLeagueFormValues = useLeague((e) => e.setUpdateLeagueFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);
  const searchText = useLeague((e) => e.searchValue);

  const queryKey = useGetAllLeaguesQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : {
        first: limit,
        ...(afterCursor ? { after: afterCursor } : {}),
        ...(searchText ? { queryField: 'name', searchText } : {}),
      };

  const { data, isLoading, isFetching } = useGetAllLeaguesQuery({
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

  const { mutateAsync: deleteMutation } = useDeleteLeagueMutation();

  const leagues = data?.leagues ? data?.leagues.edges.map((q) => q.node) : [];
  const pageInfo = data?.leagues.pageInfo;

  const onUpdate = (league: UpdateLeagueFormInput) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLeagueFormValues(league);
  };

  const columns: Column<LeagueNode>[] = [
    { title: 'Name', accessor: 'name' },
    {
      title: 'Facebook',
      accessor: 'facebook',
      render: (row) =>
        row.facebook ? (
          <Button size="compact-xs" component="a" href={row.facebook} target="_blank">
            Visit Facebook
          </Button>
        ) : null,
    },
    {
      title: 'Twitter',
      accessor: 'twitter',
      render: (row) =>
        row.twitter ? (
          <Button size="compact-xs" color="black" component="a" href={row.twitter} target="_blank">
            Visit X
          </Button>
        ) : null,
    },
    {
      title: 'Instagram',
      accessor: 'instagram',
      render: (row) =>
        row.instagram ? (
          <Button
            variant="gradient"
            gradient={{ from: 'pink', to: 'red', deg: 90 }}
            size="compact-xs"
            component="a"
            href={row.instagram}
            target="_blank"
          >
            Visit Instagram
          </Button>
        ) : null,
    },
    {
      title: 'Website',
      accessor: 'website',
      render: (row) =>
        row.website ? (
          <Button size="compact-xs" color="green" component="a" href={row.website} target="_blank">
            Visit Website
          </Button>
        ) : null,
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
            onClick={() => confirmDelete({ name: 'League', id: row._id, deleteMutation, queryKey })}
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
      data={leagues}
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
      emptyMessage="Create your first league to get started."
      useLegacyPagination
    />
  );
}
