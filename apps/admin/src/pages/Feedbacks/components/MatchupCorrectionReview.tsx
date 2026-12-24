import { Box, Button, Grid, Group, Loader, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useBattleQuery } from '@/api/battles';
import { useUpdateFeedbackStatus, type Feedback } from '@/api/feedbacks';
import { battleLineup } from '@/utils/battleLineup';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';

const PANEL = {
  border: '1px solid var(--mantine-color-dark-4)',
  borderRadius: 'var(--mantine-radius-sm)',
  backgroundColor: 'var(--mantine-color-dark-7)',
  color: 'var(--mantine-color-gray-0)',
  minHeight: '120px',
  whiteSpace: 'pre-wrap' as const,
  overflowWrap: 'anywhere' as const,
  lineHeight: 1.7,
};

export function MatchupCorrectionReview({
  feedback,
  onDone,
}: {
  feedback: Feedback;
  onDone: () => void;
}) {
  const { data: battle, isLoading } = useBattleQuery(feedback.pageId, {
    enabled: Boolean(feedback.pageId),
  });
  const { mutateAsync: updateStatus, isPending } = useUpdateFeedbackStatus();

  if (isLoading) {
    return <Loader size="sm" />;
  }

  const lineup = battle
    ? battleLineup(
        battle.type,
        battle.emcees.map((emcee) => emcee.alias)
      )
    : '';

  const confirmApprove = () =>
    modals.openConfirmModal({
      title: 'Approve lineup correction',
      children: (
        <Text size="sm">
          The feedback is marked approved. Nothing on the battle changes: fix its emcees in the
          battle form yourself.
        </Text>
      ),
      labels: { confirm: 'Approve', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          await updateStatus({ id: feedback.id, status: 'approved' });
          showSuccessToast('Lineup correction approved');
          onDone();
        } catch (error) {
          handleApiError(error, 'Could not approve the correction');
        }
      },
    });

  return (
    <Box>
      <Title order={3} mb={4} c="white">
        Battle lineup correction
      </Title>
      <Text size="sm" c="dimmed" mb="md">
        {battle?.name ?? 'This battle no longer exists'}
      </Text>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="red">
            Listed now
          </Text>
          <Box p="md" style={PANEL}>
            {lineup || 'No emcees listed'}
          </Box>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="green">
            What the sender says is wrong
          </Text>
          <Box p="md" style={PANEL}>
            {feedback.content}
          </Box>
        </Grid.Col>
      </Grid>

      {feedback.status === 'pending' ? (
        <Group justify="flex-end" mt="md">
          <Button color="green" onClick={confirmApprove} loading={isPending}>
            Approve
          </Button>
        </Group>
      ) : null}
    </Box>
  );
}
