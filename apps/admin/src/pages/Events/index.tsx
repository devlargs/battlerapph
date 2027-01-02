import { useState } from 'react';
import { Button, SegmentedControl } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import type { EventVideoStatus } from '@/types/database';
import { AddEventsModal } from './components/AddEventsModal';
import { EventFormDrawer } from './components/EventFormDrawer';
import { EventsTable } from './components/EventsTable';
import { useEvent } from './store/useEvent';

const VIDEO_STATUS_OPTIONS: { value: EventVideoStatus; label: string }[] = [
  { value: 'NO_BATTLES', label: 'No battles yet' },
  { value: 'NONE', label: 'No videos yet' },
  { value: 'SOME', label: 'Some videos missing' },
  { value: 'ALL', label: 'All videos added' },
];

export function Events() {
  const isSuperadmin = useCurrentUserRole() === 'superadmin';
  const [addingMultiple, setAddingMultiple] = useState(false);
  const setOpenDrawer = useEvent((e) => e.setOpenDrawer);
  const setDrawerType = useEvent((e) => e.setDrawerType);
  const limit = useEvent((e) => e.limit);
  const searchValue = useEvent((e) => e.searchValue);
  const sortBy = useEvent((e) => e.sortBy);
  const sortOrder = useEvent((e) => e.sortOrder);
  const isCompleteFilter = useEvent((e) => e.isCompleteFilter);
  const noMainEventFilter = useEvent((e) => e.noMainEventFilter);
  const videoStatusFilter = useEvent((e) => e.videoStatusFilter);
  const setLimit = useEvent((e) => e.setLimit);
  const setSearchValue = useEvent((e) => e.setSearchValue);
  const setSortBy = useEvent((e) => e.setSortBy);
  const setSortOrder = useEvent((e) => e.setSortOrder);
  const setPage = useEvent((e) => e.setPage);
  const setIsCompleteFilter = useEvent((e) => e.setIsCompleteFilter);
  const setNoMainEventFilter = useEvent((e) => e.setNoMainEventFilter);
  const setVideoStatusFilter = useEvent((e) => e.setVideoStatusFilter);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  const onRowsPerPageChange = (value: number) => {
    setLimit(value);
  };

  const clearFilters = () => {
    setSearchValue('');
    setSortBy(undefined);
    setSortOrder(undefined);
    setIsCompleteFilter(undefined);
    setNoMainEventFilter(false);
    setVideoStatusFilter([]);
  };

  const hasFilters = Boolean(
    sortBy ||
    searchValue ||
    sortOrder ||
    isCompleteFilter !== undefined ||
    noMainEventFilter ||
    videoStatusFilter.length > 0
  );

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <EventFormDrawer />
      {isSuperadmin && (
        <AddEventsModal opened={addingMultiple} onClose={() => setAddingMultiple(false)} />
      )}
      <PageHeader
        title="Events"
        onAdd={onAdd}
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
            kind: 'multi',
            key: 'videoStatus',
            label: 'Battle videos',
            placeholder: 'Any',
            options: VIDEO_STATUS_OPTIONS,
            value: videoStatusFilter,
            onChange: (value) => {
              setPage(1);
              setVideoStatusFilter(value as EventVideoStatus[]);
            },
          },
          {
            key: 'noMainEvent',
            label: 'No main events yet',
            description: 'Events with no battle set as the main event.',
            checked: noMainEventFilter,
            onChange: (checked) => {
              setPage(1);
              setNoMainEventFilter(checked);
            },
          },
        ]}
        onSearch={setSearchValue}
        searchPlaceholder="Search by name"
        rowsPerPage={limit}
        onRowsPerPageChange={onRowsPerPageChange}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
      />
      <EventsTable />
    </>
  );
}
