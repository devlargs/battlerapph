import { useEffect, useMemo } from 'react';
import { Box, Button, Loader, Text } from '@mantine/core';
import { useDeleteMultiSound, useMultiSoundsQuery, type MultiSound } from '@/api/multiSounds';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { confirmDelete } from '@/utils/confirmDelete';
import { MultiSoundSortBy, useMultiSound } from '../store/useMultiSound';

type MultiSoundNode = MultiSound;

export function MultiSoundsTable() {
  const setOpenDrawer = useMultiSound((e) => e.setOpenDrawer);
  const setDrawerType = useMultiSound((e) => e.setDrawerType);
  const setUpdateFormValues = useMultiSound((e) => e.setUpdateFormValues);
  const searchText = useMultiSound((e) => e.searchValue);
  const limit = useMultiSound((e) => e.limit);

  const page = useMultiSound((e) => e.page);
  const sortBy = useMultiSound((e) => e.sortBy);
  const sortOrder = useMultiSound((e) => e.sortOrder);
  const setPage = useMultiSound((e) => e.setPage);
  const setSortBy = useMultiSound((e) => e.setSortBy);
  const setSortOrder = useMultiSound((e) => e.setSortOrder);

  const { data, isLoading, isFetching } = useMultiSoundsQuery({
    page,
    limit,
    search: searchText || undefined,
    sortBy,
    sortOrder,
  });

  const { mutateAsync: deleteMutation } = useDeleteMultiSound();

  const entries = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (entry: MultiSoundNode) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateFormValues({
      id: entry.id,
      phrase: entry.phrase,
      syllables: entry.syllables.join('-'),
      sounds: entry.sounds.join('-'),
      note: entry.note ?? '',
    });
  };

  const columns: Column<MultiSoundNode>[] = [
    { title: 'Word or phrase', accessor: 'phrase', sortable: true },
    { title: 'Syllables', accessor: 'syllables', render: (row) => row.syllables.join('-') },
    {
      title: 'Sounds like',
      accessor: 'sounds',
      render: (row) => (
        <Text span size="sm" ff="monospace">
          {row.sounds.join('-')}
        </Text>
      ),
    },
    { title: 'Note', accessor: 'note' },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() => confirmDelete({ name: 'Multi Sound', id: row.id, deleteMutation })}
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
          data={entries}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="Add a word that is said differently than it is spelled."
          sortKey={sortBy as keyof MultiSoundNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as MultiSoundSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {entries.length && !isLoading && !isFetching ? (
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
