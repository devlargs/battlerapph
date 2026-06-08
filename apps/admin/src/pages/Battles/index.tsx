import { PageHeader } from '@/components/PageHeader';
import { BattleFormDrawer } from './components/BattleFormDrawer';
import { BattlesTable } from './components/BattlesTable';
// import { FeaturedBattlesSection } from './components/FeaturedBattlesSection';
import { useBattle } from './store/useBattle';

export function Battles() {
  const limit = useBattle((e) => e.limit);
  const sortBy = useBattle((e) => e.sortBy);
  const searchValue = useBattle((e) => e.searchValue);
  const sortOrder = useBattle((e) => e.sortOrder);

  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setSearchValue = useBattle((e) => e.setSearchValue);
  const setPage = useBattle((e) => e.setPage);
  const setLimit = useBattle((e) => e.setLimit);
  const setSortBy = useBattle((e) => e.setSortBy);
  const setSortOrder = useBattle((e) => e.setSortOrder);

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
      <BattleFormDrawer />
      {/* FeaturedBattlesSection — moving to a dedicated page; per-row Feature action remains in BattlesTable */}
      {/* <FeaturedBattlesSection /> */}
      <PageHeader
        onAdd={onAdd}
        title="Battles"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPage={limit}
        clearFilters={clearFilters}
        hasFilters={hasFilters}
      />
      <BattlesTable />
    </>
  );
}
