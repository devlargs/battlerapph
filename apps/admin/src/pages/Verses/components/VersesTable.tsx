import dayjs from 'dayjs';
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Flex, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { DATE_FORMAT } from '@/constants/formats';
import {
  GetVersesQuery,
  useGenerateBattleVerseMutation,
  useGetVersesQuery,
  useUpdateBattleMutation,
  useUpdateBattleStatusMutation,
  VerseStatus,
} from '@/graphql/generated/types';
import { useJudging } from '@/pages/Verses/store/useJudging';
import { useVerse, VerseSortBy } from '@/pages/Verses/store/useVerse';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { revalidateWebsite } from '@/utils/revalidateWebsite';

type VerseNode = NonNullable<NonNullable<GetVersesQuery['battles']>['edges'][number]['node']>;

export function VersesTable() {
  const navigate = useNavigate();
  const setOpenLinesModal = useVerse((e) => e.setOpenLinesModal);
  const setVerseLinesBattle = useVerse((e) => e.setVerseLinesBattle);
  const setOpenJudgingModal = useJudging((e) => e.setOpenModal);
  const setJudgingFormValues = useJudging((e) => e.setJudgingFormValues);
  const { mutateAsync } = useUpdateBattleStatusMutation();
  const { mutateAsync: updateBattle } = useUpdateBattleMutation();
  const { mutateAsync: generateVerse, isPending: isGeneratingVerse } =
    useGenerateBattleVerseMutation();
  const queryKey = useGetVersesQuery.getKey();

  const searchText = useVerse((e) => e.searchValue);
  const limit = useVerse((e) => e.limit);
  const page = useVerse((e) => e.page);
  const setPage = useVerse((e) => e.setPage);
  const sortBy = useVerse((e) => e.sortBy);
  const sortOrder = useVerse((e) => e.sortOrder);
  const setSortBy = useVerse((e) => e.setSortBy);
  const setSortOrder = useVerse((e) => e.setSortOrder);
  const verseIsCompleteFilter = useVerse((e) => e.verseIsCompleteFilter);

  const filters = {
    limit,
    page,
    ...(searchText && {
      name: {
        contains: searchText,
      },
    }),
    ...(verseIsCompleteFilter !== undefined && { verseIsComplete: verseIsCompleteFilter }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetVersesQuery({
    filters,
  });

  const verses = data?.battles ? data?.battles.edges.map((q) => q.node) : [];
  const pageInfo = data?.battles.pageInfo;

  const handleUpdate = (verse: VerseNode) => {
    navigate(`/admin/battles/${verse._id}/verses`);
  };

  const handleEditLines = (verse: VerseNode) => {
    setVerseLinesBattle({
      _id: verse._id,
      name: verse.name,
      slug: verse.slug || null,
    });
    setOpenLinesModal(true);
  };

  const handlePublish = (publish: boolean, id: string, slug: string | null | undefined) => {
    const status = !publish ? VerseStatus.Published : VerseStatus.InProgress;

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
          if (slug) {
            await revalidateWebsite([`/battles/${slug}`]);
          }
          await queryClient.invalidateQueries({ queryKey });
        }
      },
    });
  };

  const handleToggleVerseComplete = (verse: VerseNode) => {
    const nextValue = !verse.verseIsComplete;

    modals.openConfirmModal({
      title: 'Confirm',
      children: (
        <Text>
          Are you sure you want to mark this verse as {nextValue ? 'complete' : 'incomplete'}?
        </Text>
      ),
      labels: {
        confirm: nextValue ? 'Mark Complete' : 'Mark Incomplete',
        cancel: 'Cancel',
      },
      confirmProps: { color: nextValue ? 'green' : 'gray' },
      onConfirm: async () => {
        const data = await updateBattle({
          id: verse._id,
          input: { verseIsComplete: nextValue },
        });
        if (data?.updateBattle) {
          await queryClient.invalidateQueries({ queryKey });
        }
      },
    });
  };

  const handleGenerateVerse = async (id: string) => {
    generateVerse(
      { id },
      {
        onError: (error) => handleGraphQLError(error),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey });
          notifications.show({
            title: 'Success',
            message: 'Verse generated successfully',
            color: 'green',
          });
        },
      }
    );
  };

  const handleJudging = (verse: VerseNode) => {
    setOpenJudgingModal(true);

    // Convert existing judging data to our store format
    const existingJudges =
      verse.judging?.map((judgingItem) => ({
        judgeId: judgingItem.judge?.id || null,
        alias: judgingItem.judge?.alias || '',
        content: judgingItem.content || '',
        votedFor: judgingItem.votedFor || [],
      })) || [];

    setJudgingFormValues({
      _id: verse._id,
      battleId: verse._id, // The verse ID is the battle ID
      judges: existingJudges,
      battleEmceeIds: verse.emcees?.map((emcee) => emcee._id) || [],
    });
  };

  const columns: Column<VerseNode>[] = [
    {
      title: 'Battle',
      accessor: 'name',
      render: (row) => row.name,
      sortable: true,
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
      sortable: true,
    },
    {
      title: 'Verse Complete',
      accessor: 'verseIsComplete',
      render: (row) => (
        <Badge color={row.verseIsComplete ? 'green' : 'gray'} size="sm">
          {row.verseIsComplete ? 'Yes' : 'No'}
        </Badge>
      ),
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
          <Flex gap="md" wrap="wrap">
            <Button
              size="compact-xs"
              color="cyan"
              onClick={() => handleEditLines(row)}
              disabled={isGeneratingVerse}
            >
              Lines
            </Button>
            <Button
              size="compact-xs"
              color="yellow"
              onClick={() => handleUpdate(row)}
              disabled={isGeneratingVerse}
            >
              Update
            </Button>
            <Button
              size="compact-xs"
              color={row.verseIsComplete ? 'gray' : 'green'}
              onClick={() => handleToggleVerseComplete(row)}
              disabled={isGeneratingVerse}
            >
              {row.verseIsComplete ? 'Mark Incomplete' : 'Mark Complete'}
            </Button>
            {!row.promo && (
              <Button
                size="compact-xs"
                color="red"
                onClick={() => handleJudging(row)}
                disabled={isGeneratingVerse}
              >
                Judging
              </Button>
            )}
            {row.status !== VerseStatus.Empty ? (
              <Button
                size="compact-xs"
                color={isPublished ? 'blue' : 'green'}
                onClick={() => handlePublish(isPublished, row._id, row.slug)}
                disabled={isGeneratingVerse}
              >
                {isPublished ? 'Unpublish' : 'Publish'}
              </Button>
            ) : null}
            {row.status === VerseStatus.Empty &&
              import.meta.env.VITE_ALLOW_VERSE_GENERATION === 'true' && (
                <Button
                  size="compact-xs"
                  color="grape"
                  onClick={() => handleGenerateVerse(row._id)}
                  loading={isGeneratingVerse}
                  disabled={isGeneratingVerse}
                >
                  Generate
                </Button>
              )}
          </Flex>
        );
      },
    },
  ];

  useEffect(() => setPage(1), [searchText, verseIsCompleteFilter]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {isLoading || (searchText && isFetching) ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={verses}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="No verses found."
          sortKey={sortBy as keyof VerseNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as VerseSortBy);
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
          }}
        />
      )}

      {!isLoading && !isFetching && (
        <PaginationControls total={totalPages} value={page} onChange={setPage} />
      )}
    </>
  );
}
