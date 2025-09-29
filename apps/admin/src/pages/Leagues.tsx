import { LeagueFormDrawer } from '@/components/@lib/forms/LeagueFormDrawer';
import { LeaguesTable } from '@/components/@lib/tables/LeaguesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useLeague } from '@/store/useLeague';

export function Leagues() {
  const limit = useLeague((e) => e.limit);
  const searchValue = useLeague((e) => e.searchValue);
  const sortBy = useLeague((e) => e.sortBy);
  const sortOrder = useLeague((e) => e.sortOrder);

  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);
  const setSearchValue = useLeague((e) => e.setSearchValue);
  const setLimit = useLeague((e) => e.setLimit);
  const setPage = useLeague((e) => e.setPage);
  const setSortBy = useLeague((e) => e.setSortBy);
  const setSortOrder = useLeague((e) => e.setSortOrder);

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
  };

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder);

  return (
    <>
      <LeagueFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Leagues"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />
      <LeaguesTable />
    </>
  );
}
