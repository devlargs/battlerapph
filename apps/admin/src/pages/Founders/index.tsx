import { PageHeader } from '@/components/PageHeader';
import { FounderFormDrawer } from './components/FounderFormDrawer';
import { FoundersTable } from './components/FoundersTable';
import { useFounder } from './store/useFounder';

export function Founders() {
  const limit = useFounder((e) => e.limit);
  const sortBy = useFounder((e) => e.sortBy);
  const searchValue = useFounder((e) => e.searchValue);
  const sortOrder = useFounder((e) => e.sortOrder);

  const setOpenDrawer = useFounder((e) => e.setOpenDrawer);
  const setDrawerType = useFounder((e) => e.setDrawerType);
  const setSearchValue = useFounder((e) => e.setSearchValue);
  const setLimit = useFounder((e) => e.setLimit);
  const setPage = useFounder((e) => e.setPage);
  const setSortBy = useFounder((e) => e.setSortBy);
  const setSortOrder = useFounder((e) => e.setSortOrder);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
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
      <FounderFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Founders"
        onSearch={setSearchValue}
        searchPlaceholder="Search by Alias"
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPage={limit}
        clearFilters={clearFilters}
        hasFilters={hasFilters}
      />
      <FoundersTable />
    </>
  );
}
