import { useState } from 'react';
import { Button, Flex, Loader } from '@mantine/core';
import { Column, PaginatedTable } from '@/components/Table/Table';
import { GetAllVersesQuery, useGetAllVersesQuery } from '@/graphql/generated/types';
import { useVerse } from '@/store/useVerse';

type VerseNode = NonNullable<NonNullable<GetAllVersesQuery['verses']>['edges'][number]['node']>;

export function VersesTable() {
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);
  const setOpenModal = useVerse((e) => e.setOpenModal);
  const setUpdateVerseFormValues = useVerse((e) => e.setUpdateVerseFormValues);

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllVersesQuery({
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

  const verses = data?.verses ? data?.verses.edges.map((q) => q.node) : [];
  const pageInfo = data?.verses.pageInfo;

  const handleUpdate = (verse: VerseNode) => {
    setOpenModal(true);
    setUpdateVerseFormValues({
      _id: verse._id,
      verse: verse.verse || '',
    });
  };

  const columns: Column<VerseNode>[] = [
    {
      title: 'Battle',
      accessor: 'battle',
      render: (row) => row.battle.name,
    },
    {
      title: 'Verse',
      accessor: 'verse',
      render: (row) => {
        return (
          <Flex gap="md">
            <Button size="compact-xs" color="yellow" onClick={() => handleUpdate(row)}>
              Update
            </Button>
          </Flex>
        );
      },
    },
  ];

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <PaginatedTable
      columns={columns}
      data={verses}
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
      emptyMessage="No verses found."
    />
  );
}
