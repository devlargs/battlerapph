import { useEffect, useMemo } from 'react';
import { Box, Button, Loader } from '@mantine/core';
import { useDeleteTechnique, useTechniquesQuery, type Technique } from '@/api/techniques';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { confirmDelete } from '@/utils/confirmDelete';
import { TechniqueSortBy, useTechnique } from '../store/useTechnique';

type TechniqueNode = Technique;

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

  const { data, isLoading, isFetching } = useTechniquesQuery({
    page,
    limit,
    search: searchText || undefined,
    sortBy,
    sortOrder,
  });

  const { mutateAsync: deleteMutation } = useDeleteTechnique();

  const techniques = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (technique: TechniqueNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateTechniqueFormValues({
      id: technique.id,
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
            onClick={() => confirmDelete({ name: 'Technique', id: row.id, deleteMutation })}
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
