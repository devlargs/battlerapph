import { useEffect, useMemo } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetTechniquesQuery,
  useDeleteTechniqueMutation,
  useGetTechniquesQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { TechniqueSortBy, useTechnique } from '../store/useTechnique';

type TechniqueNode = NonNullable<
  NonNullable<GetTechniquesQuery['techniques']>['edges'][number]['node']
>;

export function TechniquesTable() {
  const setOpenDrawer = useTechnique((e) => e.setOpenDrawer);
  const setDrawerType = useTechnique((e) => e.setDrawerType);
  const setUpdateTechniqueFormValues = useTechnique((e) => e.setUpdateTechniqueFormValues);
  const searchText = useTechnique((e) => e.searchValue);
  const limit = useTechnique((e) => e.limit);

  const page = useTechnique((e) => e.page);
  const sortBy = useTechnique((e) => e.sortBy);
  const sortOrder = useTechnique((e) => e.sortOrder);
  const setPage = useTechnique((e) => e.setPage);
  const setSortBy = useTechnique((e) => e.setSortBy);
  const setSortOrder = useTechnique((e) => e.setSortOrder);

  const queryKey = useGetTechniquesQuery.getKey();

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

  const { data, isLoading, isFetching } = useGetTechniquesQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteTechniqueMutation();

  const techniques = data?.techniques ? data?.techniques.edges.map((q) => q.node) : [];
  const pageInfo = data?.techniques.pageInfo;

  const onUpdate = (technique: TechniqueNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateTechniqueFormValues({
      _id: technique._id,
      name: technique.name,
    });
  };

  const columns: Column<TechniqueNode>[] = [
    { title: 'Name', accessor: 'name', sortable: true },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() =>
              confirmDelete({ name: 'Technique', id: row._id, deleteMutation, queryKey })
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

  useEffect(() => setPage(1), [searchText]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={techniques}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Create your first technique to get started."
          sortKey={sortBy as keyof TechniqueNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as TechniqueSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {techniques.length && !isLoading && !isFetching ? (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      ) : null}
    </>
  );
}
