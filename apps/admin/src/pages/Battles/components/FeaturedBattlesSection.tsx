import { useState } from 'react';
import { formatMonthYearLabel } from '@battlerapph/utils';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Loader,
  Paper,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { modals } from '@mantine/modals';
import { useDeleteFeaturedBattle, useFeaturedBattles } from '@/api/featuredBattles';
import { useTableColumns } from '@/components/Table/tableColumns';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { SetFeaturedBattleModal } from './SetFeaturedBattleModal';

const COLUMNS = [
  { key: 'month', label: 'Month' },
  { key: 'battle', label: 'Battle' },
  { key: 'league', label: 'League' },
  { key: 'actions', label: 'Actions', hideTitle: true, width: 60 },
];

export function FeaturedBattlesSection() {
  const { columnsMenu, isVisible, ...resize } = useTableColumns('featured-battles', COLUMNS);
  const { data = [], isLoading } = useFeaturedBattles();
  const { mutateAsync: deleteFeatured, isPending: isDeleting } = useDeleteFeaturedBattle();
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
          showSuccessToast('Featured battle removed');
        } catch (error) {
          handleApiError(error);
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
          <Group gap="xs">
            {data.length > 0 && columnsMenu}
            <Button size="xs" variant="light" onClick={() => setModalOpen(true)}>
              Set Featured Battle
            </Button>
          </Group>
        </Group>

        <Text size="xs" c="dimmed" mb="sm">
          One featured battle per calendar month. Shown on the public homepage as &quot;Featured
          Battle of the Month&quot;.
        </Text>

        {isLoading ? (
          <Loader size="sm" />
        ) : data.length === 0 ? (
          <Text size="sm" c="dimmed">
            No featured battles configured yet.
          </Text>
        ) : (
          <Box style={{ overflowX: 'auto' }}>
            <Table striped highlightOnHover withTableBorder {...resize.tableProps}>
              <Table.Thead>
                <Table.Tr>
                  {COLUMNS.filter((column) => isVisible(column.key)).map((column) => (
                    <Table.Th key={column.key} w={column.width} {...resize.thProps(column.key)}>
                      {column.hideTitle ? null : column.label}
                      {resize.handle(column.key, column.label)}
                    </Table.Th>
                  ))}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.map((row) => (
                  <Table.Tr key={row.id}>
                    {isVisible('month') && (
                      <Table.Td>
                        <Badge variant="outline">{formatMonthYearLabel(row.monthYear)}</Badge>
                        <Text size="xs" c="dimmed" mt={4}>
                          {row.monthYear}
                        </Text>
                      </Table.Td>
                    )}
                    {isVisible('battle') && <Table.Td>{row.battle?.name ?? '—'}</Table.Td>}
                    {isVisible('league') && (
                      <Table.Td>{row.battle?.event?.league?.name ?? '—'}</Table.Td>
                    )}
                    {isVisible('actions') && (
                      <Table.Td>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          aria-label="Remove featured battle"
                          loading={isDeleting}
                          onClick={() =>
                            handleDelete(
                              row.id,
                              `${formatMonthYearLabel(row.monthYear)} — ${row.battle?.name ?? 'Unknown battle'}`
                            )
                          }
                        >
                          ×
                        </ActionIcon>
                      </Table.Td>
                    )}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Box>
        )}
      </Paper>
    </>
  );
}
