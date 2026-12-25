import { SegmentedControl } from '@mantine/core';
import { useBattleLiveUpdates } from '@/api/battleLive';
import { PageHeader } from '@/components/PageHeader';
import type { VerseStatus } from '@/types/database';
import { JudgingModal } from './components/JudgingModal';
import { VersesTable } from './components/VersesTable';
import { DEFAULT_VERSE_SORT, useVerse } from './store/useVerse';

const STATUS_FILTERS: { status: VerseStatus; label: string; description: string }[] = [
  { status: 'EMPTY', label: 'Empty', description: 'Battles with no verse lines yet.' },
  {
    status: 'IN_PROGRESS',
    label: 'In Progress',
    description: 'Battles with lines that are not published.',
  },
  { status: 'PUBLISHED', label: 'Published', description: 'Battles with published verses.' },
];

export function Verses() {
  useBattleLiveUpdates();
  const limit = useVerse((e) => e.limit);
  const sortBy = useVerse((e) => e.sortBy);
  const searchValue = useVerse((e) => e.searchValue);
  const sortOrder = useVerse((e) => e.sortOrder);
  const verseIsCompleteFilter = useVerse((e) => e.verseIsCompleteFilter);
  const statusFilter = useVerse((e) => e.statusFilter);

  const setSearchValue = useVerse((e) => e.setSearchValue);
  const setPage = useVerse((e) => e.setPage);
  const setLimit = useVerse((e) => e.setLimit);
  const setSortBy = useVerse((e) => e.setSortBy);
  const setSortOrder = useVerse((e) => e.setSortOrder);
  const setVerseIsCompleteFilter = useVerse((e) => e.setVerseIsCompleteFilter);
  const toggleStatusFilter = useVerse((e) => e.toggleStatusFilter);
  const clearStatusFilter = useVerse((e) => e.clearStatusFilter);

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(DEFAULT_VERSE_SORT.sortBy);
    setSortOrder(DEFAULT_VERSE_SORT.sortOrder);
    setVerseIsCompleteFilter(undefined);
    clearStatusFilter();
  };

  const hasFilters = Boolean(
    sortBy !== DEFAULT_VERSE_SORT.sortBy ||
    sortOrder !== DEFAULT_VERSE_SORT.sortOrder ||
    searchValue ||
    verseIsCompleteFilter !== undefined ||
    statusFilter.length > 0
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
            size="xs"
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
        advancedFilters={STATUS_FILTERS.map(({ status, label, description }) => ({
          key: status,
          label,
          description,
          checked: statusFilter.includes(status),
          onChange: (checked) => {
            setPage(1);
            toggleStatusFilter(status, checked);
          },
        }))}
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
