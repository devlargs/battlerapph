import { PageHeader } from '@/components/PageHeader';
import { MultiSoundFormDrawer } from './components/MultiSoundFormDrawer';
import { MultiSoundsTable } from './components/MultiSoundsTable';
import { useMultiSound } from './store/useMultiSound';

export function MultiSounds() {
  const limit = useMultiSound((e) => e.limit);
  const searchValue = useMultiSound((e) => e.searchValue);
  const sortBy = useMultiSound((e) => e.sortBy);
  const sortOrder = useMultiSound((e) => e.sortOrder);

  const setOpenDrawer = useMultiSound((e) => e.setOpenDrawer);
  const setDrawerType = useMultiSound((e) => e.setDrawerType);
  const setSearchValue = useMultiSound((e) => e.setSearchValue);
  const setLimit = useMultiSound((e) => e.setLimit);
  const setPage = useMultiSound((e) => e.setPage);
  const setSortBy = useMultiSound((e) => e.setSortBy);
  const setSortOrder = useMultiSound((e) => e.setSortOrder);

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
      <MultiSoundFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Multi Sounds"
        onSearch={setSearchValue}
        searchPlaceholder="Search by word or phrase"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />
      <MultiSoundsTable />
    </>
  );
}
