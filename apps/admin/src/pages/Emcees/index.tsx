import { SegmentedControl } from '@mantine/core';
import { PageHeader } from '@/components/PageHeader';
import { EmceeFormDrawer } from './components/EmceeFormDrawer';
import { EmceesTable } from './components/EmceesTable';
import { useEmcee, type EmceeSortBy } from './store/useEmcee';

export function Emcees() {
  const limit = useEmcee((e) => e.limit);
  const sortBy = useEmcee((e) => e.sortBy);
  const searchValue = useEmcee((e) => e.searchValue);
  const sortOrder = useEmcee((e) => e.sortOrder);
  const isCompleteFilter = useEmcee((e) => e.isCompleteFilter);
  const noPictureFilter = useEmcee((e) => e.noPictureFilter);
  const noNameFilter = useEmcee((e) => e.noNameFilter);
  const noSocialsFilter = useEmcee((e) => e.noSocialsFilter);

  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setSearchValue = useEmcee((e) => e.setSearchValue);
  const setLimit = useEmcee((e) => e.setLimit);
  const setPage = useEmcee((e) => e.setPage);
  const setSortBy = useEmcee((e) => e.setSortBy);
  const setSortOrder = useEmcee((e) => e.setSortOrder);
  const setIsCompleteFilter = useEmcee((e) => e.setIsCompleteFilter);
  const setNoPictureFilter = useEmcee((e) => e.setNoPictureFilter);
  const setNoNameFilter = useEmcee((e) => e.setNoNameFilter);
  const setNoSocialsFilter = useEmcee((e) => e.setNoSocialsFilter);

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
    setNoNameFilter(false);
    setNoSocialsFilter(false);
  };

  const hasFilters = Boolean(
    sortBy ||
    searchValue ||
    sortOrder ||
    isCompleteFilter !== undefined ||
    noPictureFilter ||
    noNameFilter ||
    noSocialsFilter
  );

  const isHighestFirst = (key: EmceeSortBy) => sortBy === key && sortOrder === 'desc';

  const toggleHighestFirst = (key: EmceeSortBy) => (checked: boolean) => {
    setPage(1);
    setSortBy(checked ? key : undefined);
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
            key: 'mostBattles',
            label: 'Most battles',
            description: 'Order by number of battles, highest first.',
            checked: isHighestFirst('battleCount'),
            onChange: toggleHighestFirst('battleCount'),
          },
          {
            key: 'mostViewed',
            label: 'Most viewed',
            description: 'Order by total YouTube views of their battles, highest first.',
            checked: isHighestFirst('totalViews'),
            onChange: toggleHighestFirst('totalViews'),
          },
          {
            key: 'mostAccolades',
            label: 'Most accolades',
            description: 'Order by number of accolades, highest first.',
            checked: isHighestFirst('accolades'),
            onChange: toggleHighestFirst('accolades'),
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
          {
            key: 'noName',
            label: 'No First/Last Name',
            description: 'Emcees missing a first name, a last name or both.',
            checked: noNameFilter,
            onChange: (checked) => {
              setPage(1);
              setNoNameFilter(checked);
            },
          },
          {
            key: 'noSocials',
            label: 'No Socials',
            description: 'Emcees with no Facebook, Instagram, Spotify, Twitter/X or YouTube link.',
            checked: noSocialsFilter,
            onChange: (checked) => {
              setPage(1);
              setNoSocialsFilter(checked);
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
