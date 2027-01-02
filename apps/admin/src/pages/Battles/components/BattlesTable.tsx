import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { battleTypeLabel, formatIsoDate } from '@battlerapph/utils';
import { formatNumber } from 'largs-utils';
import { Badge, Box, Group, Loader, Text, Tooltip } from '@mantine/core';
import { useBattlesQuery, type Battle } from '@/api/battles';
import { BattleEditorsBadge } from '@/components/BattleLive/BattleLive';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { YoutubeViews } from '@/components/YoutubeViews/YoutubeViews';
import { DATE_FORMAT } from '@/constants/formats';
import type { VerseStatus } from '@/types/database';
import { getBattleTypeColor } from '@/utils/getBattleTypeUtils';
import { BattleSortBy, UpdateBattleFormInput, useBattle } from '../store/useBattle';
import { BattleNameLink } from './BattleNameLink';
import { BattleRowActions } from './BattleRowActions';
import { SetFeaturedBattleModal } from './SetFeaturedBattleModal';

type BattleNode = Battle;

const VERSE_STATUS: Record<VerseStatus, { label: string; color: string }> = {
  EMPTY: { label: 'Empty', color: 'gray' },
  IN_PROGRESS: { label: 'In Progress', color: 'blue' },
  PUBLISHED: { label: 'Published', color: 'green' },
};

/** When a battle was created or updated, and by whom. */
function ChangeStamp({ at, by }: { at: string; by?: string }) {
  return (
    <>
      <Text size="sm">{dayjs(at).format(`${DATE_FORMAT} HH:mm`)}</Text>
      {by && (
        <Text size="xs" c="dimmed" style={{ overflowWrap: 'anywhere' }}>
          {by}
        </Text>
      )}
    </>
  );
}

export function BattlesTable() {
  const [featureModal, setFeatureModal] = useState<{
    open: boolean;
    battleId?: string;
    battleName?: string;
  }>({ open: false });

  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setUpdateBattleFormValues = useBattle((e) => e.setUpdateBattleFormValues);
  const searchText = useBattle((e) => e.searchValue);
  const limit = useBattle((e) => e.limit);
  const page = useBattle((e) => e.page);
  const setPage = useBattle((e) => e.setPage);
  const sortBy = useBattle((e) => e.sortBy);
  const sortOrder = useBattle((e) => e.sortOrder);
  const setSortBy = useBattle((e) => e.setSortBy);
  const setSortOrder = useBattle((e) => e.setSortOrder);
  const isCompleteFilter = useBattle((e) => e.isCompleteFilter);
  const noWinnerFilter = useBattle((e) => e.noWinnerFilter);
  const videoFilter = useBattle((e) => e.videoFilter);
  const statusFilter = useBattle((e) => e.statusFilter);
  const verseIsCompleteFilter = useBattle((e) => e.verseIsCompleteFilter);

  const { data, isLoading } = useBattlesQuery({
    page,
    limit,
    search: searchText || undefined,
    sortBy,
    sortOrder,
    isComplete: isCompleteFilter,
    noWinner: noWinnerFilter || undefined,
    noVideo: videoFilter === 'NO_VIDEO' || undefined,
    hasVideo: videoFilter === 'HAS_VIDEO' || undefined,
    statuses: statusFilter.length > 0 ? statusFilter : undefined,
    verseIsComplete: verseIsCompleteFilter,
  });

  const battles = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onUpdate = (battle: BattleNode) => {
    const updateBattleFormInput: UpdateBattleFormInput = {
      id: battle.id,
      name: battle.name,
      type: battle.type,
      event: battle.event?.id ?? '',
      emcees: battle.emcees.map((emcee) => emcee.id),
      winners: battle.winners.map((winner) => winner.id),
      promo: battle.promo,
      youtubeVideoUrls: battle.youtubeVideoUrls,
      image: battle.image,
      isComplete: battle.isComplete,
      partOf: battle.partOf ?? '',
      partNumber: battle.partNumber,
      isMainEvent: battle.isMainEvent,
    };

    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateBattleFormValues(updateBattleFormInput);
  };

  const columns: Column<BattleNode>[] = [
    {
      title: 'Name',
      accessor: 'name',
      sortable: true,
      render: (row) => (
        <>
          <BattleNameLink
            name={row.name}
            youtubeVideoUrls={row.youtubeVideoUrls}
            youtubeId={row.youtubeId}
          />
          {row.partOf ? (
            <Tooltip label="Linked as a later part of its part 1 battle; the result goes on part 1">
              <Badge size="xs" variant="light" color="blue" ml={6}>
                Part {row.partNumber}
              </Badge>
            </Tooltip>
          ) : null}
          <BattleEditorsBadge battleId={row.id} />
        </>
      ),
    },
    {
      title: 'Date',
      accessor: 'date',
      sortable: true,
      render: (row) => (
        <Box style={{ whiteSpace: 'nowrap' }}>
          {row.event?.date ? formatIsoDate(row.event.date) : 'N/A'}
        </Box>
      ),
    },
    {
      title: 'Type',
      accessor: 'type',
      render: (row) => (
        <Group gap={4}>
          <Badge size="sm" miw="max-content" bg={getBattleTypeColor(row.type)}>
            {battleTypeLabel(row.type)}
          </Badge>
          {row.promo && (
            <Badge size="sm" miw="max-content" variant="light">
              Promo
            </Badge>
          )}
        </Group>
      ),
    },
    {
      title: 'Event',
      accessor: 'event',
      render: (row) => (
        <>
          <Text size="sm">{row.event?.name || 'N/A'}</Text>
          {row.event?.league && (
            <Text size="xs" c="dimmed">
              {row.event.league.name}
            </Text>
          )}
        </>
      ),
    },
    {
      title: 'Emcees',
      accessor: 'emcees',
      render: (row) => (
        <Box style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {row.emcees.map((emcee) => (
            <Tooltip
              key={emcee.id}
              label={row.winners?.some((winner) => winner.id === emcee.id) ? 'Winner' : 'Loser'}
              transitionProps={{ transition: 'scale-x', duration: 300 }}
            >
              <Badge
                key={emcee.id}
                size="sm"
                miw="max-content"
                color={row.winners?.some((winner) => winner.id === emcee.id) ? 'green' : 'red'}
              >
                {emcee.alias}
              </Badge>
            </Tooltip>
          ))}
        </Box>
      ),
    },
    {
      title: 'Verses',
      accessor: 'status',
      sortable: true,
      render: (row) => (
        <Group gap={4}>
          <Badge size="sm" miw="max-content" color={VERSE_STATUS[row.status].color}>
            {VERSE_STATUS[row.status].label}
          </Badge>
          {row.verseIsComplete && (
            <Badge size="sm" miw="max-content" variant="light" color="green">
              Complete
            </Badge>
          )}
        </Group>
      ),
    },
    {
      title: 'Youtube Views',
      accessor: 'youtubeViews',
      sortable: true,
      render: (row) => <YoutubeViews views={row.youtubeViews} />,
    },
    {
      title: 'Youtube Likes',
      accessor: 'youtubeLikes',
      render: (row) => formatNumber(row.youtubeLikes ?? 0),
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
    },
    {
      title: 'Created',
      accessor: 'createdAt',
      render: (row) => <ChangeStamp at={row.createdAt} by={row.createdBy?.email} />,
    },
    {
      title: 'Updated',
      accessor: 'updatedAt',
      sortable: true,
      render: (row) => <ChangeStamp at={row.updatedAt} by={row.updatedBy?.email} />,
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <BattleRowActions
          battle={row}
          onUpdate={() => onUpdate(row)}
          onFeature={() => setFeatureModal({ open: true, battleId: row.id, battleName: row.name })}
        />
      ),
    },
  ];

  useEffect(
    () => setPage(1),
    [searchText, isCompleteFilter, noWinnerFilter, videoFilter, statusFilter, verseIsCompleteFilter]
  );

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  return (
    <>
      <SetFeaturedBattleModal
        opened={featureModal.open}
        onClose={() => setFeatureModal({ open: false })}
        battleId={featureModal.battleId}
        battleName={featureModal.battleName}
      />
      {/* Only the first load of a page/search shows the loader; a refetch after an edit keeps the rows. */}
      {isLoading ? (
        <Loader mt="md" size="sm" />
      ) : (
        <Table
          columns={columns}
          data={battles}
          pageInfo={pageInfo}
          isLoading={isLoading}
          limit={limit}
          emptyMessage="No battles found."
          resizeKey="battles"
          sortKey={sortBy as keyof BattleNode}
          sortDirection={sortOrder}
          onSort={(key) => {
            setPage(1);
            setSortBy(key as BattleSortBy);
            // A newly picked column starts ascending; clicking it again flips the order.
            setSortOrder(sortBy === key && sortOrder === 'asc' ? 'desc' : 'asc');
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
