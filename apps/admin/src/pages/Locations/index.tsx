import { SegmentedControl } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { LocationFormDrawer } from './components/LocationFormDrawer';
import { LocationsTable } from './components/LocationsTable';
import { useLocation } from './store/useLocation';

export function Locations() {
  const limit = useLocation((e) => e.limit);
  const searchValue = useLocation((e) => e.searchValue);
  const sortBy = useLocation((e) => e.sortBy);
  const sortOrder = useLocation((e) => e.sortOrder);
  const isCompleteFilter = useLocation((e) => e.isCompleteFilter);

  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setSearchValue = useLocation((e) => e.setSearchValue);
  const setLimit = useLocation((e) => e.setLimit);
  const setPage = useLocation((e) => e.setPage);
  const setSortBy = useLocation((e) => e.setSortBy);
  const setSortOrder = useLocation((e) => e.setSortOrder);
  const setIsCompleteFilter = useLocation((e) => e.setIsCompleteFilter);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
    setIsCompleteFilter(undefined);
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder || isCompleteFilter !== undefined);

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <LocationFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Locations"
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
      <LocationsTable />
    </>
  );
}
