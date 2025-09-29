import { Select } from '@mantine/core';
import { FeedbacksTable } from '@/components/@lib/tables/FeedbacksTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { FeedbackStatus } from '@/graphql/generated/types';
import { useFeedback } from '@/store/useFeedback';

export function Feedbacks() {
  const limit = useFeedback((e) => e.limit);
  const sortBy = useFeedback((e) => e.sortBy);
  const sortOrder = useFeedback((e) => e.sortOrder);
  const pageFilter = useFeedback((e) => e.pageFilter);
  const userFilter = useFeedback((e) => e.userFilter);
  const statusFilter = useFeedback((e) => e.statusFilter);

  const setLimit = useFeedback((e) => e.setLimit);
  const setPage = useFeedback((e) => e.setPage);
  const setSortBy = useFeedback((e) => e.setSortBy);
  const setSortOrder = useFeedback((e) => e.setSortOrder);
  const setStatusFilter = useFeedback((e) => e.setStatusFilter);

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
    setStatusFilter(FeedbackStatus.Pending);
  };

  const onRowsPerPageChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  const hasFilters = Boolean(
    sortBy || sortOrder || pageFilter || userFilter || statusFilter !== FeedbackStatus.Pending
  );

  const statusOptions = [
    { value: '', label: 'All' },
    { value: FeedbackStatus.Pending, label: 'Pending' },
    { value: FeedbackStatus.Rejected, label: 'Rejected' },
    { value: FeedbackStatus.Approved, label: 'Approved' },
  ];

  return (
    <>
      <PageHeader
        title="Feedback"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
        statusFilter={
          <Select
            data={statusOptions}
            value={statusFilter || ''}
            onChange={(value) => setStatusFilter((value as FeedbackStatus) || undefined)}
            placeholder="Filter by status"
            size="sm"
            style={{ width: '150px' }}
          />
        }
      />
      <FeedbacksTable />
    </>
  );
}
