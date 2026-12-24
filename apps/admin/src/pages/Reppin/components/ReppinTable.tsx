import { useEffect, useMemo } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { useDeleteReppin, useReppinsQuery, type Reppin } from '@/api/reppins';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { confirmDelete } from '@/utils/confirmDelete';
import { ReppinSortBy, useReppin } from '../store/useReppin';

type ReppinNode = Reppin;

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

  const { data, isLoading, isFetching } = useReppinsQuery({
    page,
    limit,
    search: searchText || undefined,
    sortBy,
    sortOrder,
  });

  const { mutateAsync: deleteMutation } = useDeleteReppin();

  const reppins = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (reppin: ReppinNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateReppinFormValues({
      id: reppin.id,
      name: reppin.name,
      imageSource: reppin.imageSource ?? '',
      image: reppin.image,
    });
  };

  const columns: Column<ReppinNode>[] = [
    { title: 'Name', accessor: 'name', sortable: true },
    {
      title: 'Image',
      accessor: 'imageSource',
      render: (row) =>
        row.image || row.imageSource ? (
          <ImageCardHover src={(row.image || row.imageSource) as string} />
        ) : null,
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() => confirmDelete({ name: 'Reppin', id: row.id, deleteMutation })}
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
        <PaginationControls
          total={totalPages}
          value={page}
          onChange={setPage}
          totalResults={pageInfo?.totalCount ?? 0}
        />
      ) : null}
    </>
  );
}
