import { useEffect, useMemo, useState } from 'react';
import { formatNumber } from 'largs-utils';
import { Badge, Box, Button, Loader, Tooltip } from '@mantine/core';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import PaginationControls from '@/components/PaginationControls/PaginationControls';
import { Column, PaginatedTable as Table } from '@/components/Table/Table';
import {
  GetBattlesQuery,
  useDeleteBattleMutation,
  useGetBattlesQuery,
} from '@/graphql/generated/types';
import { confirmDelete } from '@/utils/confirmDelete';
import { getBattleTypeColor, getBattleTypeLabel } from '@/utils/getBattleTypeUtils';
import { revalidateWebsite } from '@/utils/revalidateWebsite';
import { SetFeaturedBattleModal } from './SetFeaturedBattleModal';
import { BattleSortBy, UpdateBattleFormInput, useBattle } from '../store/useBattle';

type BattleNode = NonNullable<NonNullable<GetBattlesQuery['battles']>['edges'][number]['node']>;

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

  const queryKey = useGetBattlesQuery.getKey();

  const filters = {
    limit,
    page,
    ...(searchText && {
      name: {
        contains: searchText,
      },
    }),
    ...(isCompleteFilter !== undefined && { isComplete: isCompleteFilter }),
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useGetBattlesQuery({
    filters,
  });

  const { mutateAsync: deleteMutation } = useDeleteBattleMutation();

  const battles = data?.battles ? data?.battles.edges.map((q: { node: BattleNode }) => q.node) : [];
  const pageInfo = data?.battles.pageInfo;

  const onUpdate = (battle: BattleNode) => {
    const updateBattleFormInput: Omit<UpdateBattleFormInput, 'updatedBy'> = {
      _id: battle._id,
      name: battle.name,
      type: battle.type,
      event: battle.event._id,
      emcees: battle.emcees.map((emcee) => emcee._id),
      winners: battle.winners?.map((winner) => winner._id) || [],
      promo: battle.promo,
      youtubeVideoUrls: battle.youtubeVideoUrls,
      image: battle.image || '',
      isComplete: battle.isComplete,
    };

    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateBattleFormValues(updateBattleFormInput);
  };

  const columns: Column<BattleNode>[] = [
    { title: 'Name', accessor: 'name', sortable: true },
    {
      title: 'Complete',
      accessor: 'isComplete',
      render: (row) => (
        <Badge color={row.isComplete ? 'green' : 'gray'} size="sm">
          {row.isComplete ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      title: 'Type',
      accessor: 'type',
      render: (row) => (
        <Badge size="sm" bg={getBattleTypeColor(row.type)}>
          {getBattleTypeLabel(row.type)}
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
      render: (row) => row.event.league?.name || 'N/A',
    },
    {
      title: 'Emcees',
      accessor: 'emcees',
      render: (row) => (
        <Box style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {row.emcees.map((emcee: { _id: string; alias: string }) => (
            <Tooltip
              key={emcee._id}
              label={row.winners?.some((winner) => winner._id === emcee._id) ? 'Winner' : 'Loser'}
              transitionProps={{ transition: 'scale-x', duration: 300 }}
            >
              <Badge
                key={emcee._id}
                size="sm"
                color={row.winners?.some((winner) => winner._id === emcee._id) ? 'green' : 'red'}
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
      render: (row) => formatNumber(row.youtubeViews ?? 0),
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
                id: row._id,
                deleteMutation,
                queryKey,
                successCallback: async () => await revalidateWebsite(['/', '/battles']),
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
                battleId: row._id,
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

  useEffect(() => setPage(1), [searchText, isCompleteFilter]);

  const totalPages = useMemo(() => pageInfo?.totalPages || 0, [pageInfo?.totalPages]);

  if (isLoading || (searchText && isFetching)) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <>
      <SetFeaturedBattleModal
        opened={featureModal.open}
        onClose={() => setFeatureModal({ open: false })}
        battleId={featureModal.battleId}
        battleName={featureModal.battleName}
      />
      {isLoading || (searchText && isFetching) ? (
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
