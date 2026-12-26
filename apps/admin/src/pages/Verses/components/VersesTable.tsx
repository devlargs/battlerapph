import dayjs from 'dayjs';
import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Flex, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { fetchJudgeNames, useBattlesQuery, useUpdateBattleFlags, type Battle } from '@/api/battles';
import { BattleEditorsBadge } from '@/components/BattleLive/BattleLive';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { YoutubeViews } from '@/components/YoutubeViews/YoutubeViews';
import { DATE_FORMAT } from '@/constants/formats';
import { useCurrentUserRole } from '@/pages/Auth/store/useLogin';
import { useJudging } from '@/pages/Verses/store/useJudging';
import { useVerse, VerseSortBy } from '@/pages/Verses/store/useVerse';
import { handleApiError } from '@/utils/handleApiError';
import { GenerateVerseButton } from './GenerateVerseButton';

type VerseNode = Battle;

export function VersesTable() {
  const navigate = useNavigate();
  const setOpenJudgingModal = useJudging((e) => e.setOpenModal);
  const setJudgingFormValues = useJudging((e) => e.setJudgingFormValues);
  const { mutateAsync: updateBattleFlags } = useUpdateBattleFlags();
  // Transcription runs on the machine serving the console, so only the local
  // dev console offers it. `import.meta.env.DEV` is false in a build, which
  // drops the button and its code.
  const role = useCurrentUserRole();
  const canGenerateVerse = import.meta.env.DEV && role === 'superadmin';

  const searchText = useVerse((e) => e.searchValue);
  const limit = useVerse((e) => e.limit);
  const page = useVerse((e) => e.page);
  const setPage = useVerse((e) => e.setPage);
  const sortBy = useVerse((e) => e.sortBy);
  const sortOrder = useVerse((e) => e.sortOrder);
  const setSortBy = useVerse((e) => e.setSortBy);
  const setSortOrder = useVerse((e) => e.setSortOrder);
  const verseIsCompleteFilter = useVerse((e) => e.verseIsCompleteFilter);
  const statusFilter = useVerse((e) => e.statusFilter);

  const { data, isLoading } = useBattlesQuery({
    limit,
    page,
    search: searchText || undefined,
    verseIsComplete: verseIsCompleteFilter,
    statuses: statusFilter.length > 0 ? statusFilter : undefined,
    sortBy,
    sortOrder,
  });

  const verses = useMemo(() => data?.items ?? [], [data]);
  const pageInfo = data?.pageInfo;

  const judgeIds = useMemo(
    () =>
      [...new Set(verses.flatMap((verse) => verse.judging.map((entry) => entry.judgeId)))].sort(),
    [verses]
  );
  const { data: judgeNames } = useQuery({
    queryKey: ['judgeNames', judgeIds],
    queryFn: () => fetchJudgeNames(judgeIds),
    enabled: judgeIds.length > 0,
  });

  const handleEditVerses = (verse: VerseNode) => {
    navigate(`/admin/battles/${verse.id}/verses`);
  };

  const handlePublish = (publish: boolean, id: string) => {
    const status = !publish ? 'PUBLISHED' : 'IN_PROGRESS';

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
        try {
          await updateBattleFlags({ id, input: { status } });
        } catch (error) {
          handleApiError(error);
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
        try {
          await updateBattleFlags({ id: verse.id, input: { verseIsComplete: nextValue } });
        } catch (error) {
          handleApiError(error);
        }
      },
    });
  };

  const handleJudging = (verse: VerseNode) => {
    setOpenJudgingModal(true);

    // Convert existing judging data to our store format
    const existingJudges =
      verse.judging?.map((judgingItem) => ({
        judgeId: judgingItem.judgeId || null,
        alias: judgeNames?.get(judgingItem.judgeId) || '',
        content: judgingItem.content || '',
        votedFor: judgingItem.votedFor || [],
      })) || [];

    setJudgingFormValues({
      id: verse.id,
      battleId: verse.id, // The verse ID is the battle ID
      judges: existingJudges,
      battleEmceeIds: verse.emcees?.map((emcee) => emcee.id) || [],
    });
  };

  const columns: Column<VerseNode>[] = [
    {
      title: 'Battle',
      accessor: 'name',
      render: (row) => (
        <>
          {row.name}
          <BattleEditorsBadge battleId={row.id} />
        </>
      ),
      sortable: true,
    },
    {
      title: 'Youtube Views',
      accessor: 'youtubeViews',
      sortable: true,
      render: (row) => <YoutubeViews views={row.youtubeViews} />,
    },
    {
      title: 'Status',
      accessor: 'status',
      render: (row) => {
        switch (row.status) {
          case 'EMPTY':
            return <Badge color="gray">Empty</Badge>;
          case 'IN_PROGRESS':
            return <Badge color="blue">In Progress</Badge>;
          default:
            return <Badge color="green">Published</Badge>;
        }
      },
      sortable: true,
    },
    {
      title: 'Created By',
      accessor: 'createdBy',
      render: (row) => row.createdBy?.email,
    },
    {
      title: 'Created At',
      accessor: 'createdAt',
      render: (row) => dayjs(row.createdAt).format(`${DATE_FORMAT} HH:mm`),
    },
    {
      title: 'Updated By',
      accessor: 'updatedBy',
      render: (row) => row.updatedBy?.email,
    },
    {
      title: 'Updated At',
      accessor: 'updatedAt',
      sortable: true,
      render: (row) => dayjs(row.updatedAt).format(`${DATE_FORMAT} HH:mm`),
    },
    {
      title: 'Verse',
      accessor: 'verse',
      render: (row) => {
        const isPublished = row.status === 'PUBLISHED';

        return (
          <Flex gap="md" wrap="wrap">
            <Button size="compact-xs" color="cyan" onClick={() => handleEditVerses(row)}>
              Edit verses
            </Button>
            {canGenerateVerse && row.status === 'EMPTY' && <GenerateVerseButton battle={row} />}
            <Button
              size="compact-xs"
              color={row.verseIsComplete ? 'gray' : 'green'}
              onClick={() => handleToggleVerseComplete(row)}
            >
              {row.verseIsComplete ? 'Mark Incomplete' : 'Mark Complete'}
            </Button>
            {!row.promo && (
              <Button size="compact-xs" color="red" onClick={() => handleJudging(row)}>
                Judging
              </Button>
            )}
            {row.status !== 'EMPTY' ? (
              <Button
                size="compact-xs"
                color={isPublished ? 'blue' : 'green'}
                onClick={() => handlePublish(isPublished, row.id)}
              >
                {isPublished ? 'Unpublish' : 'Publish'}
              </Button>
            ) : null}
          </Flex>
        );
      },
    },
  ];

  useEffect(() => setPage(1), [searchText, verseIsCompleteFilter, statusFilter]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      {/* Only the first load of a page/search shows the loader; a refetch after an edit keeps the rows. */}
      {isLoading ? (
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

      {!isLoading && (
        <PaginationControls
          total={totalPages}
          value={page}
          onChange={setPage}
          totalResults={pageInfo?.totalCount ?? 0}
        />
      )}
    </>
  );
}
