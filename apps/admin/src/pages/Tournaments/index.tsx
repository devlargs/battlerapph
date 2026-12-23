import { PageHeader } from '@/components/PageHeader';
import { TournamentFormDrawer } from './components/TournamentFormDrawer';
import { TournamentsTable } from './components/TournamentsTable';
import { useTournament } from './store/useTournament';

export function Tournaments() {
  const setOpenDrawer = useTournament((t) => t.setOpenDrawer);
  const setDrawerType = useTournament((t) => t.setDrawerType);
  const limit = useTournament((t) => t.limit);
  const searchValue = useTournament((t) => t.searchValue);
  const sortBy = useTournament((t) => t.sortBy);
  const setLimit = useTournament((t) => t.setLimit);
  const setSearchValue = useTournament((t) => t.setSearchValue);
  const setSortBy = useTournament((t) => t.setSortBy);
  const setSortOrder = useTournament((t) => t.setSortOrder);

  const clearFilters = () => {
    setSearchValue('');
    setSortBy(undefined);
    setSortOrder(undefined);
  };

  return (
    <>
      <TournamentFormDrawer />
      <PageHeader
        title="Tournaments"
        onAdd={() => {
          setOpenDrawer(true);
          setDrawerType('create');
        }}
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        rowsPerPage={limit}
        onRowsPerPageChange={setLimit}
        hasFilters={Boolean(searchValue || sortBy)}
        clearFilters={clearFilters}
      />
      <TournamentsTable />
    </>
  );
}
