import { SegmentedControl } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { EmceeFormDrawer } from './components/EmceeFormDrawer';
import { EmceesTable } from './components/EmceesTable';
import { useEmcee } from './store/useEmcee';

export function Emcees() {
  const limit = useEmcee((e) => e.limit);
  const sortBy = useEmcee((e) => e.sortBy);
  const searchValue = useEmcee((e) => e.searchValue);
  const sortOrder = useEmcee((e) => e.sortOrder);
  const isCompleteFilter = useEmcee((e) => e.isCompleteFilter);
  const noPictureFilter = useEmcee((e) => e.noPictureFilter);

  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setSearchValue = useEmcee((e) => e.setSearchValue);
  const setLimit = useEmcee((e) => e.setLimit);
  const setPage = useEmcee((e) => e.setPage);
  const setSortBy = useEmcee((e) => e.setSortBy);
  const setSortOrder = useEmcee((e) => e.setSortOrder);
  const setIsCompleteFilter = useEmcee((e) => e.setIsCompleteFilter);
  const setNoPictureFilter = useEmcee((e) => e.setNoPictureFilter);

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
    setNoPictureFilter(false);
  };

  const hasFilters = Boolean(
    sortBy || searchValue || sortOrder || isCompleteFilter !== undefined || noPictureFilter
  );

  const isMostBattles = sortBy === 'battleCount' && sortOrder === 'desc';

  const toggleMostBattles = (checked: boolean) => {
    setPage(1);
    setSortBy(checked ? 'battleCount' : undefined);
    setSortOrder(checked ? 'desc' : undefined);
  };

  const isCompleteFilterValue =
    isCompleteFilter === undefined ? 'all' : isCompleteFilter ? 'complete' : 'incomplete';

  return (
    <>
      <EmceeFormDrawer />
      <PageHeader
        onAdd={onAdd}
        title="Emcees"
        leftFilter={
          <SegmentedControl
            size="xs"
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
            key: 'mostBattles',
            label: 'Most battles',
            description: 'Order by number of battles, highest first.',
            checked: isMostBattles,
            onChange: toggleMostBattles,
          },
          {
            key: 'noPicture',
            label: 'No picture',
            description: 'Emcees with no stored picture and no picture link.',
            checked: noPictureFilter,
            onChange: (checked) => {
              setPage(1);
              setNoPictureFilter(checked);
            },
          },
        ]}
        onSearch={setSearchValue}
        searchPlaceholder="Search by Alias"
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPage={limit}
        clearFilters={clearFilters}
        hasFilters={hasFilters}
      />
      <EmceesTable />
    </>
  );
}
