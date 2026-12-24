import { useEffect } from 'react';
import { battleTypeLabel } from '@battlerapph/utils';
import { useNavigate } from 'react-router-dom';
import { Anchor, Box, Button, Loader } from '@mantine/core';
import {
  useDeleteTournament,
  useTournamentsQuery,
  type TournamentListItem,
} from '@/api/tournaments';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { confirmDelete } from '@/utils/confirmDelete';
import { TournamentSortBy, useTournament } from '../store/useTournament';

export function TournamentsTable() {
  const navigate = useNavigate();
  const role = useCurrentUserRole();
  const setOpenDrawer = useTournament((t) => t.setOpenDrawer);
  const setDrawerType = useTournament((t) => t.setDrawerType);
  const setUpdateValues = useTournament((t) => t.setUpdateTournamentFormValues);
  const searchText = useTournament((t) => t.searchValue);
  const limit = useTournament((t) => t.limit);
  const page = useTournament((t) => t.page);
  const sortBy = useTournament((t) => t.sortBy);
  const sortOrder = useTournament((t) => t.sortOrder);
  const setPage = useTournament((t) => t.setPage);
  const setSortBy = useTournament((t) => t.setSortBy);
  const setSortOrder = useTournament((t) => t.setSortOrder);

  const { data, isLoading } = useTournamentsQuery({
    page,
    limit,
    search: searchText || undefined,
    sortBy,
    sortOrder,
  });
  const { mutateAsync: deleteMutation } = useDeleteTournament();

  const tournaments = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const openBracket = (row: TournamentListItem) => navigate(`/admin/tournaments/${row.id}`);

  const onUpdate = (row: TournamentListItem) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateValues({
      id: row.id,
      name: row.name,
      league: row.league?.id ?? '',
      type: row.type,
      size: row.size,
      imageSource: row.imageSource ?? '',
      image: row.image,
      isComplete: row.isComplete,
      yearCommenced: row.yearCommenced,
    });
  };

  const columns: Column<TournamentListItem>[] = [
    {
      title: 'Name',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <Anchor component="button" type="button" size="sm" onClick={() => openBracket(row)}>
          {row.name}
        </Anchor>
      ),
    },
    { title: 'League', accessor: 'league', render: (row) => row.league?.name ?? 'N/A' },
    { title: 'Format', accessor: 'type', render: (row) => battleTypeLabel(row.type) },
    { title: 'Entrants', accessor: 'size' },
    {
      title: 'Commenced',
      accessor: 'yearCommenced',
      render: (row) => row.yearCommenced ?? '—',
    },
    {
      title: 'Champion',
      accessor: 'champion',
      render: (row) => (row.champion ? row.champion.join(' & ') : '—'),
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
          {role === 'superadmin' && (
            <Button
              size="compact-xs"
              color="red"
              onClick={() => confirmDelete({ name: 'Tournament', id: row.id, deleteMutation })}
            >
              Delete
            </Button>
          )}
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
          <Button size="compact-xs" onClick={() => openBracket(row)}>
            Bracket
          </Button>
        </Box>
      ),
    },
  ];

  useEffect(() => setPage(1), [searchText]);

  return (
    <>
      {isLoading ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={tournaments}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Create your first tournament to get started."
          sortKey={sortBy as keyof TournamentListItem}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as TournamentSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {tournaments.length && !isLoading ? (
        <PaginationControls
          total={pageInfo?.totalPages || 0}
          value={page}
          onChange={setPage}
          totalResults={pageInfo?.totalCount ?? 0}
        />
      ) : null}
    </>
  );
}
