import { FiInfo } from 'react-icons/fi';
import { Alert, Box, Button, Flex, Pagination, ScrollArea, Table, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useDeleteLeagueMutation, useGetAllLeaguesQuery } from '@/graphql/generated/types';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

export function LeaguesTable() {
  const queryKey = useGetAllLeaguesQuery.getKey();
  const { data } = useGetAllLeaguesQuery({
    filterInput: {
      first: 10,
    },
  });

  const { mutateAsync } = useDeleteLeagueMutation();

  const leagues = data?.leagues ? data?.leagues.edges.map((q) => q.node) : [];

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

  const rows = leagues.map((league) => (
    <Table.Tr key={league._id}>
      <Table.Td>{league.name}</Table.Td>
      <Table.Td>{league.facebook ?? '-'}</Table.Td>
      <Table.Td>{league.twitter ?? '-'}</Table.Td>
      <Table.Td>{league.instagram ?? '-'}</Table.Td>
      <Table.Td>{league.website ?? '-'}</Table.Td>
      <Table.Td style={{ gap: '0.5rem' }} display="flex">
        <Button size="compact-xs" color="red" onClick={() => openDeleteLeagueModal(league._id)}>
          Delete
        </Button>
        <Button size="compact-xs" color="yellow">
          Update
        </Button>
      </Table.Td>
    </Table.Tr>
  ));

  return !rows.length ? (
    <Alert
      variant="light"
      color="blue"
      radius="xs"
      title="No Leagues Found"
      icon={<FiInfo />}
      mt="md"
    >
      Create your first league to get started.
    </Alert>
  ) : (
    <Box mt="md">
      <ScrollArea h="calc(100vh - 250px)">
        <Table stickyHeader highlightOnHover striped withColumnBorders>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Facebook</Table.Th>
              <Table.Th>Twitter</Table.Th>
              <Table.Th>Instagram</Table.Th>
              <Table.Th>Website</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>{rows}</Table.Tbody>
        </Table>
      </ScrollArea>

      <Flex justify="center" mt="xl">
        <Pagination total={10} />
      </Flex>
    </Box>
  );
}
