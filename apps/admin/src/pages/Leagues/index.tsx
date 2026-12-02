import { SegmentedControl } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { LeagueFormDrawer } from './components/LeagueFormDrawer';
import { LeaguesTable } from './components/LeaguesTable';
import { useLeague } from './store/useLeague';

export function Leagues() {
  const limit = useLeague((e) => e.limit);
  const searchValue = useLeague((e) => e.searchValue);
  const sortBy = useLeague((e) => e.sortBy);
  const sortOrder = useLeague((e) => e.sortOrder);
  const isCompleteFilter = useLeague((e) => e.isCompleteFilter);

  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);
  const setSearchValue = useLeague((e) => e.setSearchValue);
  const setLimit = useLeague((e) => e.setLimit);
  const setPage = useLeague((e) => e.setPage);
  const setSortBy = useLeague((e) => e.setSortBy);
  const setSortOrder = useLeague((e) => e.setSortOrder);
  const setIsCompleteFilter = useLeague((e) => e.setIsCompleteFilter);

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
    setIsCompleteFilter(undefined);
  };

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder || isCompleteFilter !== undefined);

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <LeagueFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Leagues"
        leftFilter={
          <SegmentedControl
            size="xs"
            value={isCompleteFilterValue}
            onChange={(value) => {
              setPage(1);
              setIsCompleteFilter(value === 'all' ? undefined : value === 'complete');
            }}
            data={[
              { label: 'All', value: 'all' },
              { label: 'Complete', value: 'complete' },
              { label: 'Incomplete', value: 'incomplete' },
            ]}
          />
        }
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
