import { useEffect, useMemo } from 'react';
import { Badge, Box, Button, Loader } from '@mantine/core';
import { useDeleteEmcee, useEmceesQuery, type EmceeListItem } from '@/api/emcees';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { YoutubeViews } from '@/components/YoutubeViews/YoutubeViews';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { confirmDelete } from '@/utils/confirmDelete';
import { EmceeSortBy, UpdateEmceeFormInput, useEmcee } from '../store/useEmcee';
import { GenerateEmceeButton } from './GenerateEmceeButton';

type EmceeNode = EmceeListItem;

export function EmceesTable() {
  // The search runs on the machine serving the console, so only the local dev
  // console offers it. `import.meta.env.DEV` is false in a build, which drops
  // the button and its code.
  const role = useCurrentUserRole();
  const canGenerate = import.meta.env.DEV && role === 'superadmin';

  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setUpdateEmceeFormValues = useEmcee((e) => e.setUpdateEmceeFormValues);
  const searchText = useEmcee((e) => e.searchValue);
  const limit = useEmcee((e) => e.limit);
  const page = useEmcee((e) => e.page);
  const setPage = useEmcee((e) => e.setPage);

  const sortBy = useEmcee((e) => e.sortBy);
  const sortOrder = useEmcee((e) => e.sortOrder);
  const setSortBy = useEmcee((e) => e.setSortBy);
  const setSortOrder = useEmcee((e) => e.setSortOrder);
  const isCompleteFilter = useEmcee((e) => e.isCompleteFilter);
  const noPictureFilter = useEmcee((e) => e.noPictureFilter);
  const noNameFilter = useEmcee((e) => e.noNameFilter);
  const noSocialsFilter = useEmcee((e) => e.noSocialsFilter);

  const { data, isLoading, isFetching } = useEmceesQuery({
    page,
    limit,
    search: searchText || undefined,
    isComplete: isCompleteFilter,
    noPicture: noPictureFilter || undefined,
    noName: noNameFilter || undefined,
    noSocials: noSocialsFilter || undefined,
    sortBy,
    sortOrder,
  });

  const { mutateAsync: deleteMutation } = useDeleteEmcee();

  const emcees = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (emcee: UpdateEmceeFormInput) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEmceeFormValues(emcee);
  };

  const columns: Column<EmceeNode>[] = [
    { title: 'Alias', accessor: 'alias', sortable: true },
    { title: 'First Name', accessor: 'firstName', sortable: true },
    { title: 'Last Name', accessor: 'lastName', sortable: true },
    {
      title: 'Accolades',
      accessor: 'accolades',
      sortable: true,
      render: (row) => (
        <Box style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {row.accolades.map((accolade, index) => (
            <Badge key={index} size="sm">
              {accolade}
            </Badge>
          ))}
        </Box>
      ),
    },
    {
      title: 'Short Description',
      accessor: 'shortDescription',
      render: (row) => (
        <>{row.shortDescription ? `${row.shortDescription?.slice(0, 30)}...` : ''}</>
      ),
    },
    {
      title: 'Long Description',
      accessor: 'longDescription',
      render: (row) => <>{row.longDescription ? `${row.longDescription?.slice(0, 30)}...` : ''}</>,
    },
    {
      title: 'Other Aliases',
      accessor: 'otherAliases',
      render: (row) => row.otherAliases?.join(', ') || 'N/A',
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => {
        const picture = row.image || row.imageSource;
        return picture ? <ImageCardHover src={picture} /> : null;
      },
      sortable: true,
    },
    {
      title: 'Battles',
      accessor: 'battleCount',
      sortable: true,
      render: (row) => (
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{row.battleCount}</span>
      ),
    },
    {
      title: 'Views',
      accessor: 'totalViews',
      sortable: true,
      render: (row) => <YoutubeViews views={row.totalViews} />,
    },
    {
      title: 'Record',
      accessor: 'record',
      render: (row) => (
        <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
          {`${row.wins}-${row.losses}`}
        </span>
      ),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() =>
              confirmDelete({
                name: 'Emcee',
                id: row.id,
                deleteMutation,
              })
            }
          >
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
          {canGenerate && <GenerateEmceeButton emcee={row} />}
        </Box>
      ),
    },
  ];

  useEffect(
    () => setPage(1),
    [searchText, isCompleteFilter, noPictureFilter, noNameFilter, noSocialsFilter]
  );

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={emcees}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="No emcees found."
          sortKey={sortBy}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as EmceeSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {!isLoading && totalPages > 0 && (
        <PaginationControls
          total={totalPages}
          value={page}
          onChange={setPage}
          totalResults={pageInfo?.totalCount ?? 0}
        />
      )}
    </>
  );
}
