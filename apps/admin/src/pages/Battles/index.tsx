import { useState } from 'react';
import { Button, SegmentedControl } from '@mantine/core';
import { useBattleLiveUpdates } from '@/api/battleLive';
import { PageHeader } from '@/components/PageHeader';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { AddBattlesModal } from './components/AddBattlesModal';
import { BattleFormDrawer } from './components/BattleFormDrawer';
import { BattlesTable } from './components/BattlesTable';
// import { FeaturedBattlesSection } from './components/FeaturedBattlesSection';
import { useBattle } from './store/useBattle';

export function Battles() {
  useBattleLiveUpdates();
  const isSuperadmin = useCurrentUserRole() === 'superadmin';
  const [addingMultiple, setAddingMultiple] = useState(false);
  const limit = useBattle((e) => e.limit);
  const sortBy = useBattle((e) => e.sortBy);
  const searchValue = useBattle((e) => e.searchValue);
  const sortOrder = useBattle((e) => e.sortOrder);
  const isCompleteFilter = useBattle((e) => e.isCompleteFilter);
  const noWinnerFilter = useBattle((e) => e.noWinnerFilter);
  const noVideoFilter = useBattle((e) => e.noVideoFilter);

  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setSearchValue = useBattle((e) => e.setSearchValue);
  const setPage = useBattle((e) => e.setPage);
  const setLimit = useBattle((e) => e.setLimit);
  const setSortBy = useBattle((e) => e.setSortBy);
  const setSortOrder = useBattle((e) => e.setSortOrder);
  const setIsCompleteFilter = useBattle((e) => e.setIsCompleteFilter);
  const setNoWinnerFilter = useBattle((e) => e.setNoWinnerFilter);
  const setNoVideoFilter = useBattle((e) => e.setNoVideoFilter);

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
    setNoVideoFilter(false);
  };

  const hasFilters = Boolean(
    sortBy ||
    searchValue ||
    sortOrder ||
    isCompleteFilter !== undefined ||
    noWinnerFilter ||
    noVideoFilter
  );

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <BattleFormDrawer />
      {isSuperadmin && (
        <AddBattlesModal opened={addingMultiple} onClose={() => setAddingMultiple(false)} />
      )}
      {/* FeaturedBattlesSection — moving to a dedicated page; per-row Feature action remains in BattlesTable */}
      {/* <FeaturedBattlesSection /> */}
      <PageHeader
        onAdd={onAdd}
        title="Battles"
        extraActions={
          isSuperadmin && (
            <Button variant="default" onClick={() => setAddingMultiple(true)}>
              Add multiple
            </Button>
          )
        }
        leftFilter={
          <SegmentedControl
            size="sm"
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
        advancedFilters={[
          {
            key: 'noWinner',
            label: 'No winner yet',
            description: 'Battles with no winner recorded. Promo battles are left out.',
            checked: noWinnerFilter,
            onChange: (checked) => {
              setPage(1);
              setNoWinnerFilter(checked);
            },
          },
          {
            key: 'noVideo',
            label: 'No video yet',
            description: 'Battles with no YouTube video. Promo battles are included.',
            checked: noVideoFilter,
            onChange: (checked) => {
              setPage(1);
              setNoVideoFilter(checked);
            },
          },
        ]}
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
