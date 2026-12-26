import { SegmentedControl } from '@mantine/core';
import { useBattleLiveUpdates } from '@/api/battleLive';
import { PageHeader } from '@/components/PageHeader';
import type { VerseStatus } from '@/types/database';
import { JudgingModal } from './components/JudgingModal';
import { VersesTable } from './components/VersesTable';
import { DEFAULT_VERSE_SORT, useVerse } from './store/useVerse';

const STATUS_OPTIONS: { value: VerseStatus; label: string }[] = [
  { value: 'EMPTY', label: 'Empty' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'PUBLISHED', label: 'Published' },
];

export function Verses() {
  useBattleLiveUpdates();
  const limit = useVerse((e) => e.limit);
  const sortBy = useVerse((e) => e.sortBy);
  const searchValue = useVerse((e) => e.searchValue);
  const sortOrder = useVerse((e) => e.sortOrder);
  const verseIsCompleteFilter = useVerse((e) => e.verseIsCompleteFilter);
  const statusFilter = useVerse((e) => e.statusFilter);
  const hasVideoFilter = useVerse((e) => e.hasVideoFilter);

  const setSearchValue = useVerse((e) => e.setSearchValue);
  const setPage = useVerse((e) => e.setPage);
  const setLimit = useVerse((e) => e.setLimit);
  const setSortBy = useVerse((e) => e.setSortBy);
  const setSortOrder = useVerse((e) => e.setSortOrder);
  const setVerseIsCompleteFilter = useVerse((e) => e.setVerseIsCompleteFilter);
  const setStatusFilter = useVerse((e) => e.setStatusFilter);
  const setHasVideoFilter = useVerse((e) => e.setHasVideoFilter);

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const isMostViewed = sortBy === 'youtubeViews' && sortOrder === 'desc';

  const toggleMostViewed = (checked: boolean) => {
    setPage(1);
    setSortBy(checked ? 'youtubeViews' : DEFAULT_VERSE_SORT.sortBy);
    setSortOrder(checked ? 'desc' : DEFAULT_VERSE_SORT.sortOrder);
  };

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(DEFAULT_VERSE_SORT.sortBy);
    setSortOrder(DEFAULT_VERSE_SORT.sortOrder);
    setVerseIsCompleteFilter(undefined);
    setStatusFilter([]);
    setHasVideoFilter(false);
  };

  const hasFilters = Boolean(
    sortBy !== DEFAULT_VERSE_SORT.sortBy ||
    sortOrder !== DEFAULT_VERSE_SORT.sortOrder ||
    searchValue ||
    verseIsCompleteFilter !== undefined ||
    statusFilter.length > 0 ||
    hasVideoFilter
  );

  const verseIsCompleteFilterValue =
    verseIsCompleteFilter === undefined ? 'all' : verseIsCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <JudgingModal />
      <PageHeader
        title="Verses"
        leftFilter={
          <SegmentedControl
            size="sm"
            value={verseIsCompleteFilterValue}
            onChange={(value) => {
              setPage(1);
              setVerseIsCompleteFilter(value === 'all' ? undefined : value === 'complete');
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
            key: 'status',
            label: 'Status',
            placeholder: 'Any status',
            options: STATUS_OPTIONS,
            value: statusFilter,
            onChange: (value) => {
              setPage(1);
              setStatusFilter(value as VerseStatus[]);
            },
          },
          {
            key: 'hasVideo',
            label: 'Has video',
            description: 'Battles with a YouTube video. Promo battles are included.',
            checked: hasVideoFilter,
            onChange: (checked) => {
              setPage(1);
              setHasVideoFilter(checked);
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
      <VersesTable />
    </>
  );
}
