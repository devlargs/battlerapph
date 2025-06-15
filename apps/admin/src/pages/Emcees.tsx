import { EmceeFormDrawer } from '@/components/@lib/forms/EmceeFormDrawer';
import { EmceesTable } from '@/components/@lib/tables/EmceesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useEmcee } from '@/store/useEmcee';

export function Emcees() {
  const limit = useEmcee((e) => e.limit);
  const sortBy = useEmcee((e) => e.sortBy);
  const searchValue = useEmcee((e) => e.searchValue);
  const sortOrder = useEmcee((e) => e.sortOrder);

  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setSearchValue = useEmcee((e) => e.setSearchValue);
  const setLimit = useEmcee((e) => e.setLimit);
  const setPage = useEmcee((e) => e.setPage);
  const setSortBy = useEmcee((e) => e.setSortBy);
  const setSortOrder = useEmcee((e) => e.setSortOrder);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const clearFilters = () => {
    setSearchValue('');
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
  };

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder);

  return (
    <>
      <EmceeFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Emcees"
        onSearch={setSearchValue}
        searchPlaceholder="Search by Alias"
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPage={limit}
        clearFilters={clearFilters}
        hasFilters={hasFilters}
      />
      <EmceesTable />
    </>
  );
}
