import { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import {
  formatMonthYearLabel,
  useDeleteFeaturedBattle,
  useFeaturedBattles,
} from '@/services/featuredBattles';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { SetFeaturedBattleModal } from './SetFeaturedBattleModal';

export function FeaturedBattlesSection() {
  const { data = [], isLoading } = useFeaturedBattles();
  const { mutateAsync: deleteFeatured, isPending: isDeleting } =
    useDeleteFeaturedBattle();
  const [modalOpen, setModalOpen] = useState(false);

  const handleDelete = (id: string, label: string) => {
    modals.openConfirmModal({
      title: 'Remove featured battle',
      children: (
        <Text size="sm">
          Remove featured battle for <strong>{label}</strong>? This cannot be undone.
        </Text>
      ),
      labels: { confirm: 'Remove', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: async () => {
        try {
          await deleteFeatured(id);
          await queryClient.invalidateQueries({ queryKey: ['featuredBattles'] });
          showSuccessToast('Featured battle removed');
        } catch (error) {
          handleGraphQLError(error);
        }
      },
    });
  };

  return (
    <>
      <SetFeaturedBattleModal opened={modalOpen} onClose={() => setModalOpen(false)} />

      <Paper withBorder p="md" mb="lg" radius="md">
        <Group justify="space-between" mb="md">
          <Title order={5}>Featured Battles by Month</Title>
          <Button size="xs" variant="light" onClick={() => setModalOpen(true)}>
            Set Featured Battle
          </Button>
        </Group>

        <Text size="xs" c="dimmed" mb="sm">
          One featured battle per calendar month. Shown on the public homepage as
          &quot;Featured Battle of the Month&quot;.
        </Text>

        {isLoading ? (
          <Loader size="sm" />
        ) : data.length === 0 ? (
          <Text size="sm" c="dimmed">
            No featured battles configured yet.
          </Text>
        ) : (
          <Table striped highlightOnHover withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Month</Table.Th>
                <Table.Th>Battle</Table.Th>
                <Table.Th>League</Table.Th>
                <Table.Th w={60} />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.map((row) => (
                <Table.Tr key={row._id}>
                  <Table.Td>
                    <Badge variant="outline">{formatMonthYearLabel(row.monthYear)}</Badge>
                    <Text size="xs" c="dimmed" mt={4}>
                      {row.monthYear}
                    </Text>
                  </Table.Td>
                  <Table.Td>{row.battle.name}</Table.Td>
                  <Table.Td>{row.battle.event.league?.name ?? '—'}</Table.Td>
                  <Table.Td>
                    <ActionIcon
                      variant="subtle"
                      color="red"
                      aria-label="Remove featured battle"
                      loading={isDeleting}
                      onClick={() =>
                        handleDelete(
                          row._id,
                          `${formatMonthYearLabel(row.monthYear)} — ${row.battle.name}`,
                        )
                      }
                    >
                      ×
                    </ActionIcon>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Paper>
    </>
  );
}
