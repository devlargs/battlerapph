import { useEffect, useMemo } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetLeaguesQuery,
  useDeleteLeagueMutation,
  useGetLeaguesQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { LeagueSortBy, UpdateLeagueFormInput, useLeague } from '../store/useLeague';

type LeagueNode = NonNullable<NonNullable<GetLeaguesQuery['leagues']>['edges'][number]['node']>;

export function LeaguesTable() {
  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);
  const setUpdateLeagueFormValues = useLeague((e) => e.setUpdateLeagueFormValues);
  const searchText = useLeague((e) => e.searchValue);
  const limit = useLeague((e) => e.limit);

  const page = useLeague((e) => e.page);
  const sortBy = useLeague((e) => e.sortBy);
  const sortOrder = useLeague((e) => e.sortOrder);
  const setPage = useLeague((e) => e.setPage);
  const setSortBy = useLeague((e) => e.setSortBy);
  const setSortOrder = useLeague((e) => e.setSortOrder);

  const queryKey = useGetLeaguesQuery.getKey();

  const filters = {
    limit,
    page,
    ...(searchText && {
      name: {
        contains: searchText,
      },
    }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetLeaguesQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteLeagueMutation();

  const leagues = data?.leagues ? data?.leagues.edges.map((q) => q.node) : [];
  const pageInfo = data?.leagues.pageInfo;

  const onUpdate = (league: UpdateLeagueFormInput) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLeagueFormValues(league);
  };

  const columns: Column<LeagueNode>[] = [
    { title: 'Name', accessor: 'name', sortable: true },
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

  useEffect(() => setPage(1), [searchText]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={leagues}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Create your first league to get started."
          sortKey={sortBy as keyof LeagueNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as LeagueSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {leagues.length && !isLoading && !isFetching ? (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}
    </>
  );
}
