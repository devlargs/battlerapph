import { useEffect, useState } from 'react';
import { Badge, Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllEmceesQuery,
  useDeleteEmceeMutation,
  useGetAllEmceesQuery,
} from '@/graphql/generated/types';
import { UpdateEmceeFormInput, useEmcee } from '@/store/useEmcee';
import { confirmDelete } from '@/utils/confirmDelete';

type EmceeNode = NonNullable<NonNullable<GetAllEmceesQuery['emcees']>['edges'][number]['node']>;

export function EmceesTable() {
  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);
  const setUpdateEmceeFormValues = useEmcee((e) => e.setUpdateEmceeFormValues);
  const searchValue = useEmcee((e) => e.searchValue);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllEmceesQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : {
        first: limit,
        ...(afterCursor ? { after: afterCursor } : {}),
        ...(searchValue
          ? {
              queryField: 'alias',
              searchText: searchValue,
            }
          : {}),
      };

  const { data, isLoading, isFetching } = useGetAllEmceesQuery({
    filterInput: paginationParams,
  });

  const onNextPage = () => {
    if (pageInfo?.hasNextPage && pageInfo.endCursor) {
      setBeforeCursor(null);
      setAfterCursor(pageInfo.endCursor);
    }
  };

  const onPrevPage = () => {
    if (pageInfo?.hasPreviousPage && pageInfo.startCursor) {
      setAfterCursor(null);
      setBeforeCursor(pageInfo.startCursor);
    }
  };

  const { mutateAsync: deleteMutation } = useDeleteEmceeMutation();

  const emcees = data?.emcees ? data?.emcees.edges.map((q) => q.node) : [];
  const pageInfo = data?.emcees.pageInfo;

  const onUpdate = (emcee: Omit<UpdateEmceeFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateEmceeFormValues(emcee);
  };

  const columns: Column<EmceeNode>[] = [
    { title: 'Alias', accessor: 'alias' },
    { title: 'First Name', accessor: 'firstName' },
    { title: 'Last Name', accessor: 'lastName' },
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
    { title: 'Short Description', accessor: 'shortDescription' },
    { title: 'Long Description', accessor: 'longDescription' },
    {
      title: 'Other Aliases',
      accessor: 'otherAliases',
      render: (row) => row.otherAliases?.join(', ') || 'N/A',
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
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
            onClick={() => confirmDelete({ name: 'Emcee', id: row._id, deleteMutation, queryKey })}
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

  useEffect(() => {
    setAfterCursor(null);
    setBeforeCursor(null);
  }, [searchValue]);

  if (isLoading || (searchValue && isFetching)) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <PaginatedTable
      columns={columns}
      data={emcees}
      pageInfo={pageInfo}
      isLoading={isLoading}
      limit={limit}
      onRowsPerPageChange={(e) => {
        if (e) {
          setAfterCursor(null);
          setBeforeCursor(null);
          setLimit(+e);
        }
      }}
      onNextPage={onNextPage}
      onPrevPage={onPrevPage}
      emptyMessage="No emcees found."
    />
  );
}
