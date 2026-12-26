import { useEffect, useMemo, useState } from 'react';
import { battleTypeLabel, formatIsoDate } from '@battlerapph/utils';
import { formatNumber } from 'largs-utils';
import { Badge, Box, Button, Loader, Tooltip } from '@mantine/core';
import { useBattlesQuery, useDeleteBattle, type Battle } from '@/api/battles';
import { BattleEditorsBadge } from '@/components/BattleLive/BattleLive';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import { YoutubeViews } from '@/components/YoutubeViews/YoutubeViews';
import { confirmDelete } from '@/utils/confirmDelete';
import { getBattleTypeColor } from '@/utils/getBattleTypeUtils';
import { BattleSortBy, UpdateBattleFormInput, useBattle } from '../store/useBattle';
import { BattleNameLink } from './BattleNameLink';
import { SetFeaturedBattleModal } from './SetFeaturedBattleModal';

type BattleNode = Battle;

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
  const noVideoFilter = useBattle((e) => e.noVideoFilter);

  const { data, isLoading } = useBattlesQuery({
    page,
    limit,
    search: searchText || undefined,
    sortBy,
    sortOrder,
    isComplete: isCompleteFilter,
    noWinner: noWinnerFilter || undefined,
    noVideo: noVideoFilter || undefined,
  });

  const { mutateAsync: deleteMutation } = useDeleteBattle();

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
          {!row.youtubeVideoUrls.length && !row.youtubeId ? (
            <Badge size="xs" variant="light" color="gray" ml={6}>
              No video yet
            </Badge>
          ) : null}
          <BattleEditorsBadge battleId={row.id} />
        </>
      ),
    },
    {
      title: 'Date',
      accessor: 'date',
      sortable: true,
      render: (row) => (row.event?.date ? formatIsoDate(row.event.date) : 'N/A'),
    },
    {
      title: 'Type',
      accessor: 'type',
      render: (row) => (
        <Badge size="sm" bg={getBattleTypeColor(row.type)}>
          {battleTypeLabel(row.type)}
        </Badge>
      ),
    },
    {
      title: 'Event',
      accessor: 'event',
      render: (row) => row.event?.name || 'N/A',
    },
    {
      title: 'League',
      accessor: 'league',
      render: (row) => row.event?.league?.name || 'N/A',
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
      title: 'Promo',
      accessor: 'promo',
      render: (row) => (
        <Badge size="sm" color={row.promo ? 'green' : 'gray'}>
          {row.promo ? 'Yes' : 'No'}
        </Badge>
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
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button
            size="compact-xs"
            color="red"
            onClick={() =>
              confirmDelete({
                name: 'Battle',
                id: row.id,
                deleteMutation,
              })
            }
          >
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
          <Button
            size="compact-xs"
            color="grape"
            onClick={() =>
              setFeatureModal({
                open: true,
                battleId: row.id,
                battleName: row.name,
              })
            }
          >
            Feature
          </Button>
        </Box>
      ),
    },
  ];

  useEffect(() => setPage(1), [searchText, isCompleteFilter, noWinnerFilter, noVideoFilter]);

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
