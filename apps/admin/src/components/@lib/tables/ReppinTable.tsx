import { useEffect, useMemo } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetReppinsQuery,
  useDeleteReppinMutation,
  useGetReppinsQuery,
} from '@/graphql/generated/types';
import { ReppinSortBy, useReppin } from '@/store/useReppin';
import { confirmDelete } from '@/utils/confirmDelete';

type ReppinNode = NonNullable<NonNullable<GetReppinsQuery['reppins']>['edges'][number]['node']>;

export function ReppinTable() {
  const setOpenDrawer = useReppin((e) => e.setOpenDrawer);
  const setDrawerType = useReppin((e) => e.setDrawerType);
  const setUpdateReppinFormValues = useReppin((e) => e.setUpdateReppinFormValues);
  const searchText = useReppin((e) => e.searchValue);
  const limit = useReppin((e) => e.limit);

  const page = useReppin((e) => e.page);
  const sortBy = useReppin((e) => e.sortBy);
  const sortOrder = useReppin((e) => e.sortOrder);
  const setPage = useReppin((e) => e.setPage);
  const setSortBy = useReppin((e) => e.setSortBy);
  const setSortOrder = useReppin((e) => e.setSortOrder);

  const queryKey = useGetReppinsQuery.getKey();

  const filters = {
    limit,
    page,
    ...(searchText && {
      name: {
        contains: searchText,
      },
    }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetReppinsQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteReppinMutation();

  const reppins = data?.reppins ? data?.reppins.edges.map((q) => q.node) : [];
  const pageInfo = data?.reppins.pageInfo;

  const onUpdate = (reppin: ReppinNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateReppinFormValues({
      _id: reppin._id,
      name: reppin.name,
      imageSource: reppin.imageSource,
    });
  };

  const columns: Column<ReppinNode>[] = [
    { title: 'Name', accessor: 'name', sortable: true },
    {
      title: 'Image Source',
      accessor: 'imageSource',
      render: (row) => (row.imageSource ? <ImageCardHover src={row.imageSource} /> : null),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() => confirmDelete({ name: 'Reppin', id: row._id, deleteMutation, queryKey })}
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

  useEffect(() => setPage(1), [searchText]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={reppins}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Create your first reppin to get started."
          sortKey={sortBy as keyof ReppinNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as ReppinSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {reppins.length && !isLoading && !isFetching ? (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}
    </>
  );
}
