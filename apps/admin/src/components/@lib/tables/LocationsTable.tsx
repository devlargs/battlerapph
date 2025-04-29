import { useState } from 'react';
import { FiInfo } from 'react-icons/fi';
import { Alert, Box, Button, Loader, ScrollArea, Table, Text, Tooltip } from '@mantine/core';
import { modals } from '@mantine/modals';
import { Pagination } from '@/components/Pagination/Pagination';
import { useDeleteLeagueMutation, useGetAllLocationsQuery } from '@/graphql/generated/types';
import { UpdateLocationFormInput, useLocation } from '@/store/useLocation';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function LocationsTable() {
  // Stores
  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);
  const setUpdateLocationFormValues = useLocation((e) => e.setUpdateLocationFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);

  // Queries / Mutations
  const queryKey = useGetAllLocationsQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllLocationsQuery({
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

  const locations = data?.locations ? data?.locations.edges.map((q) => q.node) : [];
  const pageInfo = data?.locations.pageInfo;

  const openDeleteLeagueModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete Location',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this league? This action is destructive and irreversible.
        </Text>
      ),
      labels: { confirm: 'Confirm', cancel: 'Discard' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          const data = await mutateAsync({
            id,
          });
          if (data.deleteLeague) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('League deleted successfully');
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

  const onUpdate = (loc: Omit<UpdateLocationFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateLocationFormValues(loc);
  };

  const rows = locations.map((loc) => {
    return (
      <Table.Tr key={loc._id}>
        <Table.Td>{loc.name}</Table.Td>
        <Table.Td>
          <Tooltip label={loc.address} withArrow>
            <Text truncate w={250} style={{ fontSize: '14px', cursor: 'default' }}>
              {loc.address}
            </Text>
          </Tooltip>
        </Table.Td>
        <Table.Td>{loc.latitude}</Table.Td>
        <Table.Td>{loc.longitude}</Table.Td>
        <Table.Td>{loc.createdBy?.emailAddress}</Table.Td>
        <Table.Td>{loc.updatedBy?.emailAddress}</Table.Td>
        <Table.Td style={{ gap: '0.5rem' }} display="flex">
          <Button size="compact-xs" color="red" onClick={() => openDeleteLeagueModal(loc._id)}>
            Delete
          </Button>
          <Button size="compact-xs" color="yellow" onClick={() => onUpdate(loc)}>
            Update
          </Button>
        </Table.Td>
      </Table.Tr>
    );
  });

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return !rows.length ? (
    <Alert
      variant="light"
      color="blue"
      radius="xs"
      title="No Location Found"
      icon={<FiInfo />}
      mt="md"
    >
      Create your first location to get started.
    </Alert>
  ) : (
    <Box mt="md">
      <ScrollArea h="calc(100vh - 250px)">
        <Table stickyHeader striped withColumnBorders>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Address</Table.Th>
              <Table.Th>Latitude</Table.Th>
              <Table.Th>Longitude</Table.Th>
              <Table.Th>Created By</Table.Th>
              <Table.Th>Updated By</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </ScrollArea>

      <Pagination
        hasNextPage={Boolean(pageInfo?.hasNextPage)}
        hasPreviousPage={Boolean(pageInfo?.hasPreviousPage)}
        onPrevPage={onPrevPage}
        onNextPage={onNextPage}
        rowsPerPage={limit}
        onRowsPerPageChange={(e) => {
          if (e) {
            setAfterCursor(null);
            setBeforeCursor(null);
            setLimit(+e);
          }
        }}
      />
    </Box>
  );
}
