import { TechniqueFormDrawer } from '@/components/@lib/forms/TechniqueFormDrawer';
import { TechniquesTable } from '@/components/@lib/tables/TechniquesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useTechnique } from '@/store/useTechnique';

export function Techniques() {
  const limit = useTechnique((e) => e.limit);
  const searchValue = useTechnique((e) => e.searchValue);
  const sortBy = useTechnique((e) => e.sortBy);
  const sortOrder = useTechnique((e) => e.sortOrder);

  const setOpenDrawer = useTechnique((e) => e.setOpenDrawer);
  const setDrawerType = useTechnique((e) => e.setDrawerType);
  const setSearchValue = useTechnique((e) => e.setSearchValue);
  const setLimit = useTechnique((e) => e.setLimit);
  const setPage = useTechnique((e) => e.setPage);
  const setSortBy = useTechnique((e) => e.setSortBy);
  const setSortOrder = useTechnique((e) => e.setSortOrder);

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
      <TechniqueFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Techniques"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />
      <TechniquesTable />
    </>
  );
}
