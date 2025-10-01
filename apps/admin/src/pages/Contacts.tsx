import { Select } from '@mantine/core';
import { ContactsTable } from '@/components/@lib/tables/ContactsTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { useContact } from '@/store/useContact';

export function Contacts() {
  const limit = useContact((e) => e.limit);
  const sortBy = useContact((e) => e.sortBy);
  const sortOrder = useContact((e) => e.sortOrder);
  const archivedFilter = useContact((e) => e.archivedFilter);

  const setLimit = useContact((e) => e.setLimit);
  const setPage = useContact((e) => e.setPage);
  const setSortBy = useContact((e) => e.setSortBy);
  const setSortOrder = useContact((e) => e.setSortOrder);
  const setArchivedFilter = useContact((e) => e.setArchivedFilter);

  const clearFilters = () => {
    setLimit(10);
    setPage(1);
    setSortBy(undefined);
    setSortOrder(undefined);
    setArchivedFilter(false);
  };

  const onRowsPerPageChange = (limit: number) => {
    setLimit(limit);
    setPage(1);
  };

  const hasFilters = Boolean(sortBy || sortOrder || archivedFilter);

  const statusOptions = [
    { value: '', label: 'All' },
    { value: 'false', label: 'Active' },
    { value: 'true', label: 'Archived' },
  ];

  return (
    <>
      <PageHeader
        title="Contacts"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
        statusFilter={
          <Select
            data={statusOptions}
            value={archivedFilter === undefined ? '' : archivedFilter.toString()}
            onChange={(value) => setArchivedFilter(value === '' ? undefined : value === 'true')}
            placeholder="Filter by status"
            size="sm"
            style={{ width: '150px' }}
          />
        }
      />
      <ContactsTable />
    </>
  );
}
