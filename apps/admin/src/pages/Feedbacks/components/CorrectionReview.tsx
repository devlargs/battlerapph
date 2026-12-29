import { formatShortDate } from '@battlerapph/utils';
import { Box, Button, Grid, Group, Loader, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useBattleQuery, useJudgeNamesQuery } from '@/api/battles';
import { useEmceeHistoryQuery, useEmceeQuery } from '@/api/emcees';
import { useEventQuery } from '@/api/events';
import { useUpdateFeedbackStatus, type Feedback } from '@/api/feedbacks';
import { useLeagueQuery } from '@/api/leagues';
import { useLocationQuery } from '@/api/locations';
import { useTournamentQuery } from '@/api/tournaments';
import { useVenueCorrectionQuery } from '@/api/venueCorrections';
import { battleFactsSummary } from '@/utils/battleFacts';
import { battleHistorySummary } from '@/utils/battleHistory';
import { battleLineup } from '@/utils/battleLineup';
import { correctedEventDate } from '@/utils/eventDate';
import { eventFactsSummary } from '@/utils/eventFacts';
import { handleApiError } from '@/utils/handleApiError';
import { leagueFactsSummary } from '@/utils/leagueFacts';
import { locationFactsSummary } from '@/utils/locationFacts';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { tournamentFactsSummary } from '@/utils/tournamentFacts';
import { acceptSummary, useAcceptFeedback } from '../lib/acceptFeedback';

const PANEL = {
  border: '1px solid var(--mantine-color-dark-4)',
  borderRadius: 'var(--mantine-radius-sm)',
  backgroundColor: 'var(--mantine-color-dark-7)',
  color: 'var(--mantine-color-gray-0)',
  minHeight: '120px',
  whiteSpace: 'pre-wrap' as const,
  overflowWrap: 'anywhere' as const,
  lineHeight: 1.7,
  maxHeight: '60vh',
  overflowY: 'auto' as const,
};

/** `matchup` and `facts` are battle corrections; `event`, `tournament`, `location` and `league` are facts corrections of those pages; `battleHistory` is about an emcee's battles. */
export type CorrectionKind =
  'matchup' | 'facts' | 'event' | 'tournament' | 'location' | 'league' | 'battleHistory';

const COPY: Record<
  CorrectionKind,
  {
    subject: string;
    title: string;
    listed: string;
    empty: string;
    fixIn: string;
    approved: string;
    missing: string;
  }
> = {
  matchup: {
    subject: 'battle',
    title: 'Battle lineup correction',
    listed: 'Listed now',
    empty: 'No emcees listed',
    fixIn: 'fix its emcees in the battle form yourself',
    approved: 'Lineup correction approved',
    missing: 'This battle no longer exists',
  },
  facts: {
    subject: 'battle',
    title: 'Battle facts correction',
    listed: 'Battle facts now',
    empty: 'No facts listed',
    fixIn: 'fix the fact in the battle form, the event form or the Judging window yourself',
    approved: 'Facts correction approved',
    missing: 'This battle no longer exists',
  },
  event: {
    subject: 'event',
    title: 'Event correction',
    listed: 'Event facts now',
    empty: 'No facts listed',
    fixIn: 'fix it in the event form yourself',
    approved: 'Event correction approved',
    missing: 'This event no longer exists',
  },
  tournament: {
    subject: 'tournament',
    title: 'Tournament correction',
    listed: 'Tournament facts now',
    empty: 'No facts listed',
    fixIn: 'fix it in the tournament editor or its battles yourself',
    approved: 'Tournament correction approved',
    missing: 'This tournament no longer exists',
  },
  location: {
    subject: 'venue',
    title: 'Venue correction',
    listed: 'Venue facts now',
    empty: 'No facts listed',
    fixIn: 'fix it in the location form or its events yourself',
    approved: 'Venue correction approved',
    missing: 'This venue no longer exists',
  },
  league: {
    subject: 'league',
    title: 'League correction',
    listed: 'League facts now',
    empty: 'No facts listed',
    fixIn: 'fix it in the league form yourself',
    approved: 'League correction approved',
    missing: 'This league no longer exists',
  },
  battleHistory: {
    subject: 'emcee or their battles',
    title: 'Battle history correction',
    listed: 'Battle history now',
    empty: 'No battles listed',
    fixIn: 'fix it in the battle or event form yourself',
    approved: 'Battle history correction approved',
    missing: 'This emcee no longer exists',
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
  const id = feedback.pageId;
  const isBattle = kind === 'matchup' || kind === 'facts';
  const isHistory = kind === 'battleHistory';
  const battleQuery = useBattleQuery(id, { enabled: isBattle && Boolean(id) });
  const judgeNamesQuery = useJudgeNamesQuery(
    kind === 'facts' ? (battleQuery.data?.judging ?? []).map((entry) => entry.judgeId) : []
  );
  const eventQuery = useEventQuery(id, { enabled: kind === 'event' && Boolean(id) });
  const tournamentQuery = useTournamentQuery(id, { enabled: kind === 'tournament' && Boolean(id) });
  const locationQuery = useLocationQuery(id, { enabled: kind === 'location' && Boolean(id) });
  const leagueQuery = useLeagueQuery(id, { enabled: kind === 'league' && Boolean(id) });
  const emceeQuery = useEmceeQuery(id, { enabled: isHistory && Boolean(id) });
  const historyQuery = useEmceeHistoryQuery(id, { enabled: isHistory && Boolean(id) });
  const venueQuery = useVenueCorrectionQuery(feedback, {
    enabled: feedback.status === 'pending',
  });
  const { mutateAsync: updateStatus, isPending } = useUpdateFeedbackStatus();
  const { mutateAsync: acceptFeedback, isPending: isApplying } = useAcceptFeedback();

  const isLoading = {
    matchup: battleQuery.isLoading,
    facts: battleQuery.isLoading || judgeNamesQuery.isLoading,
    event: eventQuery.isLoading,
    tournament: tournamentQuery.isLoading,
    location: locationQuery.isLoading,
    league: leagueQuery.isLoading,
    battleHistory: emceeQuery.isLoading || historyQuery.isLoading,
  }[kind];

  if (isLoading || venueQuery.isLoading) {
    return <Loader size="sm" />;
  }

  const current = (): { name?: string; listed: string } => {
    switch (kind) {
      case 'event':
        return {
          name: eventQuery.data?.name,
          listed: eventQuery.data ? eventFactsSummary(eventQuery.data) : '',
        };
      case 'tournament':
        return {
          name: tournamentQuery.data?.name,
          listed: tournamentQuery.data ? tournamentFactsSummary(tournamentQuery.data) : '',
        };
      case 'location':
        return {
          name: locationQuery.data?.name,
          listed: locationQuery.data ? locationFactsSummary(locationQuery.data) : '',
        };
      case 'league':
        return {
          name: leagueQuery.data?.name,
          listed: leagueQuery.data ? leagueFactsSummary(leagueQuery.data) : '',
        };
      case 'battleHistory':
        return {
          name: emceeQuery.data?.alias,
          listed: historyQuery.isError
            ? 'Could not load the battle history'
            : battleHistorySummary(historyQuery.data ?? [], id),
        };
      default: {
        const battle = battleQuery.data;
        if (!battle) {
          return { listed: '' };
        }
        const aliases = battle.emcees.map((emcee) => emcee.alias);
        return {
          name: battle.name,
          listed:
            kind === 'facts'
              ? battleFactsSummary(battle, judgeNamesQuery.data)
              : battleLineup(battle.type, aliases),
        };
      }
    }
  };
  const { name, listed } = current();

  const event = kind === 'event' ? eventQuery.data : null;
  const suggestedDate = event ? formatShortDate(correctedEventDate(feedback.content)) : '-';
  const listedDate = formatShortDate(event?.date);
  const canApplyDate = suggestedDate !== '-' && suggestedDate !== listedDate;

  const venue = venueQuery.data ?? null;
  const canApply = canApplyDate || Boolean(venue);

  const confirmApplyVenue = () =>
    modals.openConfirmModal({
      title: 'Apply and approve venue correction',
      children: <Text size="sm">{acceptSummary({ ...feedback, venue })}</Text>,
      labels: { confirm: 'Apply and approve', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          await acceptFeedback({ ...feedback, venue });
          showSuccessToast('Event venue updated and correction approved');
          onDone();
        } catch (error) {
          handleApiError(error, 'Could not apply the correction');
        }
      },
    });

  const confirmApplyDate = () =>
    modals.openConfirmModal({
      title: 'Apply and approve event correction',
      children: (
        <Text size="sm">
          The date of {name} changes from {listedDate === '-' ? 'not recorded' : listedDate} to{' '}
          <strong>{suggestedDate}</strong> on the site, and the feedback is marked approved.
        </Text>
      ),
      labels: { confirm: 'Apply and approve', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          await acceptFeedback(feedback);
          showSuccessToast('Event date updated and correction approved');
          onDone();
        } catch (error) {
          handleApiError(error, 'Could not apply the correction');
        }
      },
    });

  const confirmApprove = () =>
    modals.openConfirmModal({
      title: `Approve ${copy.title.toLowerCase()}`,
      children: (
        <Text size="sm">
          The feedback is marked approved. Nothing on the {copy.subject} changes: {copy.fixIn}.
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
          <Button
            color="green"
            variant={canApply ? 'default' : 'filled'}
            onClick={confirmApprove}
            loading={isPending}
            disabled={isApplying}
          >
            {canApply ? 'Approve only' : 'Approve'}
          </Button>
          {canApply ? (
            <Button
              color="green"
              onClick={venue ? confirmApplyVenue : confirmApplyDate}
              loading={isApplying}
              disabled={isPending}
            >
              Apply and approve
            </Button>
          ) : null}
        </Group>
      ) : null}
    </Box>
  );
}
