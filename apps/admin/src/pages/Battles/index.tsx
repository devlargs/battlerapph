import { Group, SegmentedControl, Switch } from '@mantine/core';
import { useBattleLiveUpdates } from '@/api/battleLive';
import { PageHeader } from '@/components/PageHeader';
import { BattleFormDrawer } from './components/BattleFormDrawer';
import { BattlesTable } from './components/BattlesTable';
// import { FeaturedBattlesSection } from './components/FeaturedBattlesSection';
import { useBattle } from './store/useBattle';

export function Battles() {
  useBattleLiveUpdates();
  const limit = useBattle((e) => e.limit);
  const sortBy = useBattle((e) => e.sortBy);
  const searchValue = useBattle((e) => e.searchValue);
  const sortOrder = useBattle((e) => e.sortOrder);
  const isCompleteFilter = useBattle((e) => e.isCompleteFilter);
  const noWinnerFilter = useBattle((e) => e.noWinnerFilter);

  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setSearchValue = useBattle((e) => e.setSearchValue);
  const setPage = useBattle((e) => e.setPage);
  const setLimit = useBattle((e) => e.setLimit);
  const setSortBy = useBattle((e) => e.setSortBy);
  const setSortOrder = useBattle((e) => e.setSortOrder);
  const setIsCompleteFilter = useBattle((e) => e.setIsCompleteFilter);
  const setNoWinnerFilter = useBattle((e) => e.setNoWinnerFilter);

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
    setIsCompleteFilter(undefined);
    setNoWinnerFilter(false);
  };

  const hasFilters = Boolean(
    sortBy || searchValue || sortOrder || isCompleteFilter !== undefined || noWinnerFilter
  );

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <BattleFormDrawer />
      {/* FeaturedBattlesSection — moving to a dedicated page; per-row Feature action remains in BattlesTable */}
      {/* <FeaturedBattlesSection /> */}
      <PageHeader
        onAdd={onAdd}
        title="Battles"
        leftFilter={
          <Group gap="md" wrap="nowrap">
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
            <Switch
              size="xs"
              label="No winner yet"
              checked={noWinnerFilter}
              onChange={(event) => {
                setPage(1);
                setNoWinnerFilter(event.currentTarget.checked);
              }}
            />
          </Group>
        }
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
