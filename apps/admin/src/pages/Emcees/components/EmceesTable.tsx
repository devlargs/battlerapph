import { useEffect, useMemo } from 'react';
import { Badge, Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetEmceesQuery,
  useDeleteEmceeMutation,
  useGetEmceesQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { EmceeSortBy, UpdateEmceeFormInput, useEmcee } from '../store/useEmcee';

type EmceeNode = NonNullable<NonNullable<GetEmceesQuery['emcees']>['edges'][number]['node']>;

export function EmceesTable() {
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

  const queryKey = useGetEmceesQuery.getKey();

  const filters = {
    limit,
    page,
    ...(searchText && {
      alias: {
        contains: searchText,
      },
    }),
    ...(isCompleteFilter !== undefined && { isComplete: isCompleteFilter }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetEmceesQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteEmceeMutation();

  const emcees = data?.emcees ? data?.emcees.edges.map((q) => q.node) : [];
  const pageInfo = data?.emcees.pageInfo;

  const onUpdate = (emcee: Omit<UpdateEmceeFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEmceeFormValues(emcee);
  };

  const columns: Column<EmceeNode>[] = [
    { title: 'Alias', accessor: 'alias', sortable: true },
    {
      title: 'Complete',
      accessor: 'isComplete',
      render: (row) => (
        <Badge color={row.isComplete ? 'green' : 'gray'} size="sm">
          {row.isComplete ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    { title: 'First Name', accessor: 'firstName', sortable: true },
    { title: 'Last Name', accessor: 'lastName', sortable: true },
    {
      title: 'Accolades',
      accessor: 'accolades',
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
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
      sortable: true,
    },
    {
      title: 'Record',
      accessor: 'record',
      render: (row) => (
        <>
          <span style={{ color: '#2F9E44' }}>{row.wins}W</span> /{' '}
          <span style={{ color: '#E03131' }}>{row.losses}L</span>
        </>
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
                id: row._id,
                deleteMutation,
                queryKey,
                successCallback: async () => await revalidateWebsite(['/', '/emcees']),
              })
            }
          >
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
        </Box>
      ),
    },
  ];

  useEffect(() => setPage(1), [searchText, isCompleteFilter]);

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
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      )}
    </>
  );
}
