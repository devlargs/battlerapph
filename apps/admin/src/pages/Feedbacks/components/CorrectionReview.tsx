import { Box, Button, Grid, Group, Loader, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useBattleQuery } from '@/api/battles';
import { useEventQuery } from '@/api/events';
import { useUpdateFeedbackStatus, type Feedback } from '@/api/feedbacks';
import { useTournamentQuery } from '@/api/tournaments';
import { battleFactsSummary } from '@/utils/battleFacts';
import { battleLineup } from '@/utils/battleLineup';
import { eventFactsSummary } from '@/utils/eventFacts';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { tournamentFactsSummary } from '@/utils/tournamentFacts';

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

/** `matchup` and `facts` are battle corrections; `event` and `tournament` are facts corrections of those pages. */
export type CorrectionKind = 'matchup' | 'facts' | 'event' | 'tournament';

const COPY: Record<
  CorrectionKind,
  { title: string; listed: string; empty: string; fixIn: string; approved: string; missing: string }
> = {
  matchup: {
    title: 'Battle lineup correction',
    listed: 'Listed now',
    empty: 'No emcees listed',
    fixIn: 'fix its emcees in the battle form yourself',
    approved: 'Lineup correction approved',
    missing: 'This battle no longer exists',
  },
  facts: {
    title: 'Battle facts correction',
    listed: 'Battle facts now',
    empty: 'No facts listed',
    fixIn: 'fix the fact in the battle or event form yourself',
    approved: 'Facts correction approved',
    missing: 'This battle no longer exists',
  },
  event: {
    title: 'Event correction',
    listed: 'Event facts now',
    empty: 'No facts listed',
    fixIn: 'fix it in the event form yourself',
    approved: 'Event correction approved',
    missing: 'This event no longer exists',
  },
  tournament: {
    title: 'Tournament correction',
    listed: 'Tournament facts now',
    empty: 'No facts listed',
    fixIn: 'fix it in the tournament editor or its battles yourself',
    approved: 'Tournament correction approved',
    missing: 'This tournament no longer exists',
  },
};

export function CorrectionReview({
  kind,
  feedback,
  onDone,
}: {
  kind: CorrectionKind;
  feedback: Feedback;
  onDone: () => void;
}) {
  const copy = COPY[kind];
  const isEvent = kind === 'event';
  const isTournament = kind === 'tournament';
  const isBattle = !isEvent && !isTournament;
  const hasId = Boolean(feedback.pageId);
  const { data: battle, isLoading: isBattleLoading } = useBattleQuery(feedback.pageId, {
    enabled: isBattle && hasId,
  });
  const { data: event, isLoading: isEventLoading } = useEventQuery(feedback.pageId, {
    enabled: isEvent && hasId,
  });
  const { data: tournament, isLoading: isTournamentLoading } = useTournamentQuery(feedback.pageId, {
    enabled: isTournament && hasId,
  });
  const isLoading = isEvent ? isEventLoading : isTournament ? isTournamentLoading : isBattleLoading;
  const { mutateAsync: updateStatus, isPending } = useUpdateFeedbackStatus();

  if (isLoading) {
    return <Loader size="sm" />;
  }

  const listed = isEvent
    ? event
      ? eventFactsSummary(event)
      : ''
    : isTournament
      ? tournament
        ? tournamentFactsSummary(tournament)
        : ''
      : !battle
        ? ''
        : kind === 'facts'
          ? battleFactsSummary(battle)
          : battleLineup(
              battle.type,
              battle.emcees.map((emcee) => emcee.alias)
            );
  const name = isEvent ? event?.name : isTournament ? tournament?.name : battle?.name;
  const subject = isEvent ? 'event' : isTournament ? 'tournament' : 'battle';

  const confirmApprove = () =>
    modals.openConfirmModal({
      title: `Approve ${copy.title.toLowerCase()}`,
      children: (
        <Text size="sm">
          The feedback is marked approved. Nothing on the {subject} changes: {copy.fixIn}.
        </Text>
      ),
      labels: { confirm: 'Approve', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          await updateStatus({ id: feedback.id, status: 'approved' });
          showSuccessToast(copy.approved);
          onDone();
        } catch (error) {
          handleApiError(error, 'Could not approve the correction');
        }
      },
    });

  return (
    <Box>
      <Title order={3} mb={4} c="white">
        {copy.title}
      </Title>
      <Text size="sm" c="dimmed" mb="md">
        {name ?? copy.missing}
      </Text>

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="red">
            {copy.listed}
          </Text>
          <Box p="md" style={PANEL}>
            {listed || copy.empty}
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
