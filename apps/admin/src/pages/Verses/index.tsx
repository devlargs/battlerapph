import { SegmentedControl } from '@mantine/core';
import { useBattleLiveUpdates } from '@/api/battleLive';
import { PageHeader } from '@/components/PageHeader';
import { JudgingModal } from './components/JudgingModal';
import { VerseLinesModal } from './components/VerseLinesModal';
import { VersesTable } from './components/VersesTable';
import { useVerse } from './store/useVerse';

export function Verses() {
  useBattleLiveUpdates();
  const limit = useVerse((e) => e.limit);
  const sortBy = useVerse((e) => e.sortBy);
  const searchValue = useVerse((e) => e.searchValue);
  const sortOrder = useVerse((e) => e.sortOrder);
  const verseIsCompleteFilter = useVerse((e) => e.verseIsCompleteFilter);

  const setSearchValue = useVerse((e) => e.setSearchValue);
  const setPage = useVerse((e) => e.setPage);
  const setLimit = useVerse((e) => e.setLimit);
  const setSortBy = useVerse((e) => e.setSortBy);
  const setSortOrder = useVerse((e) => e.setSortOrder);
  const setVerseIsCompleteFilter = useVerse((e) => e.setVerseIsCompleteFilter);

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
    setPage(1);
  };

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
    setVerseIsCompleteFilter(undefined);
  };

  const hasFilters = Boolean(
    sortBy || searchValue || sortOrder || verseIsCompleteFilter !== undefined
  );

  const verseIsCompleteFilterValue =
    verseIsCompleteFilter === undefined ? 'all' : verseIsCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <VerseLinesModal />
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
