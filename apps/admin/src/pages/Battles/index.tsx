import { useState } from 'react';
import { Button, SegmentedControl } from '@mantine/core';
import { useBattleLiveUpdates } from '@/api/battleLive';
import { PageHeader } from '@/components/PageHeader';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { JudgingModal } from '@/pages/Verses/components/JudgingModal';
import type { VerseStatus } from '@/types/database';
import { AddBattlesModal } from './components/AddBattlesModal';
import { BattleFormDrawer } from './components/BattleFormDrawer';
import { BattlesTable } from './components/BattlesTable';
// import { FeaturedBattlesSection } from './components/FeaturedBattlesSection';
import { DEFAULT_BATTLE_SORT, useBattle, type BattleVideoFilter } from './store/useBattle';

const STATUS_OPTIONS: { value: VerseStatus; label: string }[] = [
  { value: 'EMPTY', label: 'Empty' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'PUBLISHED', label: 'Published' },
];

const VIDEO_OPTIONS: { value: BattleVideoFilter; label: string }[] = [
  { value: 'HAS_VIDEO', label: 'Has video' },
  { value: 'NO_VIDEO', label: 'No video yet' },
];

const COMPLETENESS_OPTIONS = [
  { value: 'complete', label: 'Complete' },
  { value: 'incomplete', label: 'Incomplete' },
];

const completenessOf = (isComplete?: boolean) =>
  isComplete === undefined ? null : isComplete ? 'complete' : 'incomplete';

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
  const videoFilter = useBattle((e) => e.videoFilter);
  const statusFilter = useBattle((e) => e.statusFilter);
  const verseIsCompleteFilter = useBattle((e) => e.verseIsCompleteFilter);

  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setSearchValue = useBattle((e) => e.setSearchValue);
  const setPage = useBattle((e) => e.setPage);
  const setLimit = useBattle((e) => e.setLimit);
  const setSortBy = useBattle((e) => e.setSortBy);
  const setSortOrder = useBattle((e) => e.setSortOrder);
  const setIsCompleteFilter = useBattle((e) => e.setIsCompleteFilter);
  const setNoWinnerFilter = useBattle((e) => e.setNoWinnerFilter);
  const setVideoFilter = useBattle((e) => e.setVideoFilter);
  const setStatusFilter = useBattle((e) => e.setStatusFilter);
  const setVerseIsCompleteFilter = useBattle((e) => e.setVerseIsCompleteFilter);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const isMostViewed = sortBy === 'youtubeViews' && sortOrder === 'desc';

  const toggleMostViewed = (checked: boolean) => {
    setPage(1);
    setSortBy(checked ? 'youtubeViews' : DEFAULT_BATTLE_SORT.sortBy);
    setSortOrder(checked ? 'desc' : DEFAULT_BATTLE_SORT.sortOrder);
  };

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(DEFAULT_BATTLE_SORT.sortBy);
    setSortOrder(DEFAULT_BATTLE_SORT.sortOrder);
    setIsCompleteFilter(undefined);
    setNoWinnerFilter(false);
    setVideoFilter(null);
    setStatusFilter([]);
    setVerseIsCompleteFilter(undefined);
  };

  const hasFilters = Boolean(
    sortBy !== DEFAULT_BATTLE_SORT.sortBy ||
    sortOrder !== DEFAULT_BATTLE_SORT.sortOrder ||
    searchValue ||
    isCompleteFilter !== undefined ||
    noWinnerFilter ||
    videoFilter ||
    statusFilter.length > 0 ||
    verseIsCompleteFilter !== undefined
  );

  return (
    <>
      <BattleFormDrawer />
      <JudgingModal />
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
            value={completenessOf(isCompleteFilter) ?? 'all'}
            onChange={(value) => {
              setPage(1);
              setIsCompleteFilter(value === 'all' ? undefined : value === 'complete');
            }}
            data={[{ label: 'All', value: 'all' }, ...COMPLETENESS_OPTIONS]}
          />
        }
        advancedFilters={[
          {
            kind: 'multi',
            key: 'status',
            label: 'Verse status',
            placeholder: 'Any status',
            options: STATUS_OPTIONS,
            value: statusFilter,
            onChange: (value) => {
              setPage(1);
              setStatusFilter(value as VerseStatus[]);
            },
          },
          {
            kind: 'single',
            key: 'verses',
            label: 'Verses',
            placeholder: 'Complete or not',
            options: COMPLETENESS_OPTIONS,
            value: completenessOf(verseIsCompleteFilter),
            onChange: (value) => {
              setPage(1);
              setVerseIsCompleteFilter(value === null ? undefined : value === 'complete');
            },
          },
          {
            kind: 'single',
            key: 'video',
            label: 'Video',
            placeholder: 'With or without',
            options: VIDEO_OPTIONS,
            value: videoFilter,
            onChange: (value) => {
              setPage(1);
              setVideoFilter(value as BattleVideoFilter | null);
            },
          },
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
            key: 'mostViewed',
            label: 'Most Viewed',
            description: 'Order by YouTube views, highest first.',
            checked: isMostViewed,
            onChange: toggleMostViewed,
          },
        ]}
        onSearch={setSearchValue}
        searchPlaceholder="Search by name or Youtube ID"
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPage={limit}
        clearFilters={clearFilters}
        hasFilters={hasFilters}
      />
      <BattlesTable />
    </>
  );
}
