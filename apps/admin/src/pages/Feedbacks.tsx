import { FeedbacksTable } from '@/components/@lib/tables/FeedbacksTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useFeedback } from '@/store/useFeedback';

export function Feedbacks() {
  const limit = useFeedback((e) => e.limit);
  const searchValue = useFeedback((e) => e.searchValue);
  const sortBy = useFeedback((e) => e.sortBy);
  const sortOrder = useFeedback((e) => e.sortOrder);
  const pageFilter = useFeedback((e) => e.pageFilter);
  const userFilter = useFeedback((e) => e.userFilter);

  const setSearchValue = useFeedback((e) => e.setSearchValue);
  const setLimit = useFeedback((e) => e.setLimit);
  const setPage = useFeedback((e) => e.setPage);
  const setSortBy = useFeedback((e) => e.setSortBy);
  const setSortOrder = useFeedback((e) => e.setSortOrder);

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
  };

  const onRowsPerPageChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  const hasFilters = Boolean(sortBy || searchValue || sortOrder || pageFilter || userFilter);

  return (
    <>
      <PageHeader
        title="Feedback"
        onSearch={setSearchValue}
        searchPlaceholder="Search feedback content"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />
      <FeedbacksTable />
    </>
  );
}
