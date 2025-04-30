import { useState } from 'react';
import { Box, Button, HoverCard, Image, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { Column, PaginatedTable } from '@/components/Table/Table';
import { useDeleteLeagueMutation, useGetAllLeaguesQuery } from '@/graphql/generated/types';
import { UpdateLeagueFormInput, useLeague } from '@/store/useLeague';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

type League = {
  _id: string;
  name: string;
  facebook?: string | null;
  twitter?: string | null;
  instagram?: string | null;
  website?: string | null;
  image?: string | null;
};

export function LeaguesTable() {
  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);
  const setUpdateLeagueFormValues = useLeague((e) => e.setUpdateLeagueFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  const queryKey = useGetAllLeaguesQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllLeaguesQuery({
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

  const { mutateAsync } = useDeleteLeagueMutation();

  const leagues = data?.leagues ? data?.leagues.edges.map((q) => q.node) : [];
  const pageInfo = data?.leagues.pageInfo;

  const openDeleteLeagueModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete League',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this league? This action is destructive and irreversible.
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
          if (data.deleteLeague) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('League deleted successfully');
            modals.closeAll();
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

  const onUpdate = (league: UpdateLeagueFormInput) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLeagueFormValues(league);
  };

  const columns: Column<League>[] = [
    { title: 'Name', accessor: 'name' },
    {
      title: 'Facebook',
      accessor: 'facebook',
      render: (row) =>
        row.facebook ? (
          <Button size="compact-xs" component="a" href={row.facebook} target="_blank">
            Visit Facebook
          </Button>
        ) : null,
    },
    {
      title: 'Twitter',
      accessor: 'twitter',
      render: (row) =>
        row.twitter ? (
          <Button size="compact-xs" color="black" component="a" href={row.twitter} target="_blank">
            Visit X
          </Button>
        ) : null,
    },
    {
      title: 'Instagram',
      accessor: 'instagram',
      render: (row) =>
        row.instagram ? (
          <Button
            variant="gradient"
            gradient={{ from: 'pink', to: 'red', deg: 90 }}
            size="compact-xs"
            component="a"
            href={row.instagram}
            target="_blank"
          >
            Visit Instagram
          </Button>
        ) : null,
    },
    {
      title: 'Website',
      accessor: 'website',
      render: (row) =>
        row.website ? (
          <Button size="compact-xs" color="green" component="a" href={row.website} target="_blank">
            Visit Website
          </Button>
        ) : null,
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) =>
        row.image ? (
          <HoverCard width={280} shadow="md">
            <HoverCard.Target>
              <Image src={row.image} style={{ cursor: 'pointer', width: '20px' }} h="20px" />
            </HoverCard.Target>
            <HoverCard.Dropdown>
              <Image src={row.image} />
            </HoverCard.Dropdown>
          </HoverCard>
        ) : null,
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => (
        <Box display="flex" style={{ gap: '0.5rem' }}>
          <Button size="compact-xs" color="red" onClick={() => openDeleteLeagueModal(row._id)}>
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
      data={leagues}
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
      emptyMessage="Create your first league to get started."
    />
  );
}
