import { EventFormDrawer } from '@/components/@lib/forms/EventFormDrawer';
import { EventsTable } from '@/components/@lib/tables/EventsTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useEvent } from '@/store/useEvent';

export function Events() {
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const limit = useEvent((e) => e.limit);
  const searchValue = useEvent((e) => e.searchValue);
  const sortBy = useEvent((e) => e.sortBy);
  const sortOrder = useEvent((e) => e.sortOrder);
  const setLimit = useEvent((e) => e.setLimit);
  const setSearchValue = useEvent((e) => e.setSearchValue);
  const setSortBy = useEvent((e) => e.setSortBy);
  const setSortOrder = useEvent((e) => e.setSortOrder);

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
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder);

  return (
    <>
      <EventFormDrawer />
      <PageHeader
        title="Events"
        onAdd={onAdd}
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
