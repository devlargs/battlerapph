import { LocationFormDrawer } from '@/components/@lib/forms/LocationFormDrawer';
import { LocationsTable } from '@/components/@lib/tables/LocationsTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useLocation } from '@/store/useLocation';

export function Locations() {
  const limit = useLocation((e) => e.limit);
  const searchValue = useLocation((e) => e.searchValue);
  const sortBy = useLocation((e) => e.sortBy);
  const sortOrder = useLocation((e) => e.sortOrder);

  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setSearchValue = useLocation((e) => e.setSearchValue);
  const setLimit = useLocation((e) => e.setLimit);
  const setPage = useLocation((e) => e.setPage);
  const setSortBy = useLocation((e) => e.setSortBy);
  const setSortOrder = useLocation((e) => e.setSortOrder);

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
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder);

  return (
    <>
      <LocationFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Locations"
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
