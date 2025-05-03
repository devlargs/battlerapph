import { useState } from 'react';
import { Badge, Box, Button, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetBattlesQuery,
  useDeleteBattleMutation,
  useGetBattlesQuery,
} from '@/graphql/generated/types';
import { UpdateBattleFormInput, useBattle } from '@/store/useBattle';
import { getBattleTypeColor, getBattleTypeLabel } from '@/utils/getBattleTypeUtils';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

type BattleNode = NonNullable<NonNullable<GetBattlesQuery['battles']>['edges'][number]['node']>;

export function BattlesTable() {
  const setOpenDrawer = useBattle((e) => e.setOpenDrawer);
  const setDrawerType = useBattle((e) => e.setDrawerType);
  const setUpdateBattleFormValues = useBattle((e) => e.setUpdateBattleFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetBattlesQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetBattlesQuery({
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

  const { mutateAsync } = useDeleteBattleMutation();

  const battles = data?.battles ? data?.battles.edges.map((q: { node: BattleNode }) => q.node) : [];
  const pageInfo = data?.battles.pageInfo;

  const openDeleteBattleModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Battle',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this battle? This action is destructive and irreversible.
        </Text>
      ),
      labels: { confirm: 'Confirm', cancel: 'Discard' },
      confirmProps: { color: 'red' },
      closeOnConfirm: false,
      onConfirm: async () => {
        try {
          const data = await mutateAsync({
            id,
          });

          if (data.deleteBattle) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('Battle deleted successfully');
            modals.closeAll();
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

  const onUpdate = (battle: BattleNode) => {
    const updateBattleFormInput: Omit<UpdateBattleFormInput, 'updatedBy'> = {
      _id: battle._id,
      name: battle.name,
      type: battle.type,
      event: battle.event._id,
      league: battle.league?._id || '',
      emcees: battle.emcees.map((emcee) => emcee._id),
      winners: battle.winners?.map((winner) => winner._id) || [],
      promo: battle.promo,
      youtubeVideoUrls: battle.youtubeVideoUrls,
      image: battle.image || '',
      imageBlurHash: battle.imageBlurHash || '',
    };

    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateBattleFormValues(updateBattleFormInput);
  };

  const columns: Column<BattleNode>[] = [
    { title: 'Name', accessor: 'name' },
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
      render: (row) => row.league?.name || 'N/A',
    },
    {
      title: 'Emcees',
      accessor: 'emcees',
      render: (row) => (
        <Box style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {row.emcees.map((emcee: { _id: string; alias: string }) => (
            <Badge key={emcee._id} size="sm">
              {emcee.alias}
            </Badge>
          ))}
        </Box>
      ),
    },
    {
      title: 'Winner(s)',
      accessor: 'winners',
      render: (row) =>
        row.winners ? (
          <Box style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {row.winners.map((winner: { _id: string; alias: string }) => (
              <Badge key={winner._id} size="sm" color="green">
                {winner.alias}
              </Badge>
            ))}
          </Box>
        ) : (
          'N/A'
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
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button size="compact-xs" color="red" onClick={() => openDeleteBattleModal(row._id)}>
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
            Update
          </Button>
        </Box>
      ),
    },
  ];

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <PaginatedTable
      columns={columns}
      data={battles}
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
      emptyMessage="No battles found."
    />
  );
}
