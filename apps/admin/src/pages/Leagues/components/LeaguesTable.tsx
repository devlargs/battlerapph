import { useEffect, useMemo } from 'react';
import { Badge, Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { SocialMediaLinks } from '@/components/SocialMediaLinks';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { TruncatedText } from '@/components/TruncatedText';
import {
  GetLeaguesQuery,
  useDeleteLeagueMutation,
  useGetLeaguesQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { LeagueSortBy, useLeague } from '../store/useLeague';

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
  const isCompleteFilter = useLeague((e) => e.isCompleteFilter);

  const queryKey = useGetLeaguesQuery.getKey();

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

  const { data, isLoading, isFetching } = useGetLeaguesQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteLeagueMutation();

  const leagues = data?.leagues ? data?.leagues.edges.map((q) => q.node) : [];
  const pageInfo = data?.leagues.pageInfo;

  const onUpdate = (league: LeagueNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLeagueFormValues({
      ...league,
      founder: league.founder?.map((f) => f._id) ?? [],
    });
  };

  const columns: Column<LeagueNode>[] = [
    { title: 'Name', accessor: 'name', sortable: true },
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
      title: 'About',
      accessor: 'about',
      render: (row) => <TruncatedText text={row.about} maxLength={50} />,
    },
    {
      title: 'Founders',
      accessor: 'founder',
      render: (row) => (
        <Box>
          {row.founder && row.founder.length > 0 ? row.founder.map((f) => f.alias).join(', ') : '-'}
        </Box>
      ),
    },
    {
      title: 'Social Media',
      accessor: 'facebook',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
          <SocialMediaLinks
            facebook={row.facebook}
            twitter={row.twitter}
            instagram={row.instagram}
            website={row.website}
          />
        </Box>
      ),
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
                name: 'League',
                id: row._id,
                deleteMutation,
                queryKey,
                successCallback: async () => await revalidateWebsite(['/', '/leagues']),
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
