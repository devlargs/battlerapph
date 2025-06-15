import dayjs from 'dayjs';
import { useState } from 'react';
import { Badge, Button, Flex, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { Column, PaginatedTable } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import {
  GetAllVersesQuery,
  useGetAllVersesQuery,
  useUpdateBattleStatusMutation,
  VerseStatus,
} from '@/graphql/generated/types';
import { useVerse } from '@/store/useVerse';
import { queryClient } from '@/utils/queryClient';

type VerseNode = NonNullable<NonNullable<GetAllVersesQuery['battles']>['edges'][number]['node']>;

export function VersesTable() {
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);
  const setOpenModal = useVerse((e) => e.setOpenModal);
  const setUpdateVerseFormValues = useVerse((e) => e.setUpdateVerseFormValues);
  const { mutateAsync } = useUpdateBattleStatusMutation();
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

  const verses = data?.battles ? data?.battles.edges.map((q) => q.node) : [];
  const pageInfo = data?.battles.pageInfo;

  const handleUpdate = (verse: VerseNode) => {
    setOpenModal(true);
    setUpdateVerseFormValues({
      _id: verse._id,
      verse: verse.verse || '',
    });
  };

  const handlePublish = (publish: boolean, id: string) => {
    const status = !publish ? VerseStatus.Published : VerseStatus.InProgress;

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
        const data = await mutateAsync({ id, status });
        if (data?.updateBattleStatus) {
          await queryClient.invalidateQueries({ queryKey });
        }
      },
    });
  };

  const columns: Column<VerseNode>[] = [
    {
      title: 'Battle',
      accessor: 'battle',
      render: (row) => row.name,
    },
    {
      title: 'Status',
      accessor: 'status',
      render: (row) => {
        switch (row.status) {
          case VerseStatus.Empty:
            return <Badge color="gray">Empty</Badge>;
          case VerseStatus.InProgress:
            return <Badge color="blue">In Progress</Badge>;
          default:
            return <Badge color="green">Published</Badge>;
        }
      },
    },
    {
      title: 'Created By',
      accessor: 'createdBy',
      render: (row) => row.createdBy?.emailAddress,
    },
    {
      title: 'Created At',
      accessor: 'createdAt',
      render: (row) => dayjs(row.createdAt).format(`${DATE_FORMAT} HH:mm`),
    },
    {
      title: 'Updated By',
      accessor: 'updatedBy',
      render: (row) => row.updatedBy?.emailAddress,
    },
    {
      title: 'Updated At',
      accessor: 'updatedAt',
      render: (row) => dayjs(row.updatedAt).format(`${DATE_FORMAT} HH:mm`),
    },
    {
      title: 'Verse',
      accessor: 'verse',
      render: (row) => {
        const isPublished = row.status === VerseStatus.Published;

        return (
          <Flex gap="md">
            {row.status !== VerseStatus.Published && (
              <Button size="compact-xs" color="yellow" onClick={() => handleUpdate(row)}>
                Update
              </Button>
            )}
            {row.status !== VerseStatus.Empty ? (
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
      useLegacyPagination
    />
  );
}
