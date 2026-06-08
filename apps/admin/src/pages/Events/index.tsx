import { SegmentedControl } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { EventFormDrawer } from './components/EventFormDrawer';
import { EventsTable } from './components/EventsTable';
import { useEvent } from './store/useEvent';

export function Events() {
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const limit = useEvent((e) => e.limit);
  const searchValue = useEvent((e) => e.searchValue);
  const sortBy = useEvent((e) => e.sortBy);
  const sortOrder = useEvent((e) => e.sortOrder);
  const isCompleteFilter = useEvent((e) => e.isCompleteFilter);
  const setLimit = useEvent((e) => e.setLimit);
  const setSearchValue = useEvent((e) => e.setSearchValue);
  const setSortBy = useEvent((e) => e.setSortBy);
  const setSortOrder = useEvent((e) => e.setSortOrder);
  const setPage = useEvent((e) => e.setPage);
  const setIsCompleteFilter = useEvent((e) => e.setIsCompleteFilter);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
  };

  const clearFilters = () => {
    setSearchValue('');
    setSortBy(undefined);
    setSortOrder(undefined);
    setIsCompleteFilter(undefined);
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder || isCompleteFilter !== undefined);

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <EventFormDrawer />
      <PageHeader
        title="Events"
        onAdd={onAdd}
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
      <EventsTable />
    </>
  );
}
