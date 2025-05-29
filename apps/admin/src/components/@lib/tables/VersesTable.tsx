import { useState } from 'react';
import { Badge, Button, Flex, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  DocumentStatus,
  GetAllVersesQuery,
  useGetAllVersesQuery,
  useUpdateVerseMutation,
} from '@/graphql/generated/types';
import { useVerse } from '@/store/useVerse';
import { queryClient } from '@/utils/queryClient';

type VerseNode = NonNullable<NonNullable<GetAllVersesQuery['verses']>['edges'][number]['node']>;

export function VersesTable() {
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);
  const setOpenModal = useVerse((e) => e.setOpenModal);
  const setUpdateVerseFormValues = useVerse((e) => e.setUpdateVerseFormValues);
  const { mutateAsync } = useUpdateVerseMutation();
  const queryKey = useGetAllVersesQuery.getKey();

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

  const handlePublish = (publish: boolean, id: string) => {
    const status = !publish ? DocumentStatus.Published : DocumentStatus.InProgress;

    // TODO - create a confirm prompt util
    modals.openConfirmModal({
      title: 'Confirm',
      children: (
        <Text>Are you sure you want to {!publish ? 'publish' : 'unpublish'} this verse?</Text>
      ),
      labels: {
        confirm: !publish ? 'Publish' : 'Unpublish',
        cancel: 'Cancel',
      },
      confirmProps: { color: !publish ? 'green' : 'blue' },
      onConfirm: async () => {
        const data = await mutateAsync({ id, input: { status } });
        if (data?.updateVerse) {
          await queryClient.invalidateQueries({ queryKey });
        }
      },
    });
  };

  const columns: Column<VerseNode>[] = [
    {
      title: 'Battle',
      accessor: 'battle',
      render: (row) => row.battle.name,
    },
    {
      title: 'Status',
      accessor: 'status',
      render: (row) => {
        switch (row.status) {
          case DocumentStatus.Empty:
            return <Badge color="gray">Empty</Badge>;
          case DocumentStatus.InProgress:
            return <Badge color="blue">In Progress</Badge>;
          default:
            return <Badge color="green">Published</Badge>;
        }
      },
    },
    {
      title: 'Verse',
      accessor: 'verse',
      render: (row) => {
        const isPublished = row.status === DocumentStatus.Published;

        return (
          <Flex gap="md">
            <Button size="compact-xs" color="yellow" onClick={() => handleUpdate(row)}>
              Update
            </Button>
            {row.status !== DocumentStatus.Empty ? (
              <Button
                size="compact-xs"
                color={isPublished ? 'blue' : 'green'}
                onClick={() => handlePublish(isPublished, row._id)}
              >
                {isPublished ? 'Unpublish' : 'Publish'}
              </Button>
            ) : null}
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
