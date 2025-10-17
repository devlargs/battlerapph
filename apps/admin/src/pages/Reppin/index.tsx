import { PageHeader } from '@/components/PageHeader';
import { ReppinFormDrawer } from '@/pages/Reppin/components/ReppinFormDrawer';
import { ReppinTable } from '@/pages/Reppin/components/ReppinTable';
import { useReppin } from '@/pages/Reppin/store/useReppin';

export function Reppin() {
  const limit = useReppin((e) => e.limit);
  const searchValue = useReppin((e) => e.searchValue);
  const sortBy = useReppin((e) => e.sortBy);
  const sortOrder = useReppin((e) => e.sortOrder);

  const setOpenDrawer = useReppin((e) => e.setOpenDrawer);
  const setDrawerType = useReppin((e) => e.setDrawerType);
  const setSearchValue = useReppin((e) => e.setSearchValue);
  const setLimit = useReppin((e) => e.setLimit);
  const setPage = useReppin((e) => e.setPage);
  const setSortBy = useReppin((e) => e.setSortBy);
  const setSortOrder = useReppin((e) => e.setSortOrder);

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
      <ReppinFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Reppin"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />
      <ReppinTable />
    </>
  );
}
