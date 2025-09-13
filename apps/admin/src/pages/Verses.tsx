import { JudgingModal } from '@/components/@lib/modals/JudgingModal';
import { VerseModal } from '@/components/@lib/modals/VerseModal';
import { VersesTable } from '@/components/@lib/tables/VersesTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useVerse } from '@/store/useVerse';

export function Verses() {
  const limit = useVerse((e) => e.limit);
  const sortBy = useVerse((e) => e.sortBy);
  const searchValue = useVerse((e) => e.searchValue);
  const sortOrder = useVerse((e) => e.sortOrder);

  const setSearchValue = useVerse((e) => e.setSearchValue);
  const setPage = useVerse((e) => e.setPage);
  const setLimit = useVerse((e) => e.setLimit);
  const setSortBy = useVerse((e) => e.setSortBy);
  const setSortOrder = useVerse((e) => e.setSortOrder);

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
      <VerseModal />
      <JudgingModal />
      <PageHeader
        title="Verses"
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPage={limit}
        clearFilters={clearFilters}
        hasFilters={hasFilters}
      />
      <VersesTable />
    </>
  );
}
