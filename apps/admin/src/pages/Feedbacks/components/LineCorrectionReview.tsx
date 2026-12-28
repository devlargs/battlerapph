import { formatTimestamp } from '@battlerapph/utils';
import { Alert, Box, Button, Grid, Group, Loader, Text, Title } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useBattleVersesQuery } from '@/api/battles';
import { useApproveLineCorrection, useLineAnnotationCount, type Feedback } from '@/api/feedbacks';
import { getTextDifferences } from '@/utils/getTextDifferences';
import { handleApiError } from '@/utils/handleApiError';
import { findCorrectedLine, parseLineCorrection } from '@/utils/lineCorrection';
import { showSuccessToast } from '@/utils/showSuccessToast';

const PANEL = {
  border: '1px solid var(--mantine-color-dark-4)',
  borderRadius: 'var(--mantine-radius-sm)',
  backgroundColor: 'var(--mantine-color-dark-7)',
  color: 'var(--mantine-color-gray-0)',
  minHeight: '120px',
  whiteSpace: 'pre-wrap' as const,
  lineHeight: 1.7,
};

export function LineCorrectionReview({
  feedback,
  onDone,
}: {
  feedback: Feedback;
  onDone: () => void;
}) {
  const correction = parseLineCorrection(feedback.content);
  const { data: battle, isLoading } = useBattleVersesQuery(feedback.pageId, {
    enabled: Boolean(correction),
    refetchOnMount: 'always',
  });
  const { data: annotationCount = 0 } = useLineAnnotationCount(
    correction ? feedback.pageId : '',
    correction?.lineUid ?? null,
    correction?.lineId ?? 0
  );
  const { mutateAsync: approve, isPending } = useApproveLineCorrection();

  if (!correction) {
    return (
      <Alert color="yellow" title="Not a line correction">
        <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
          {feedback.content}
        </Text>
      </Alert>
    );
  }

  if (isLoading) {
    return <Loader size="sm" />;
  }

  const line = battle ? findCorrectedLine(battle.verses, correction) : null;
  const current = line?.text ?? null;
  const isStale = current !== correction.original;
  const hasRhymeTags = Boolean(line && battle?.rhymeTags.some((tag) => tag.lineId === line.id));
  const { originalText, newText } = getTextDifferences(current ?? '', correction.suggested);
  const isPendingFeedback = feedback.status === 'pending';

  const confirmApprove = () =>
    modals.openConfirmModal({
      title: 'Approve and apply correction',
      children: (
        <Text size="sm">
          The line will read the suggested text on the site and the feedback is marked approved.
          {hasRhymeTags ? ' Its rhyme tags will be removed, because they no longer fit.' : ''}
          {annotationCount > 0
            ? ` ${annotationCount === 1 ? 'One annotation points' : `${annotationCount} annotations point`} at this line; check ${annotationCount === 1 ? 'it' : 'them'} afterwards.`
            : ''}
        </Text>
      ),
      labels: { confirm: 'Approve and apply', cancel: 'Cancel' },
      confirmProps: { color: 'green' },
      onConfirm: async () => {
        try {
          await approve({ id: feedback.id, suggested: correction.suggested });
          showSuccessToast('Correction approved and applied');
          onDone();
        } catch (error) {
          handleApiError(error, 'Could not approve the correction');
        }
      },
    });

  return (
    <Box>
      <Title order={3} mb={4} c="white">
        Lyric line correction
      </Title>
      <Text size="sm" c="dimmed" mb="md">
        {battle?.name ?? 'Unknown battle'}
        {line ? ` · at ${formatTimestamp(line.timestamp)} · ${line.speaker}` : ''}
        {line?.hidden ? ' · Hidden from the site' : ''}
      </Text>

      {isStale ? (
        <Alert color="yellow" mb="md" title="The line has changed">
          {current === null
            ? 'This battle no longer has that line.'
            : `When this was sent the line read “${correction.original}”. Approving is blocked; reject it or fix the line by hand.`}
        </Alert>
      ) : null}

      <Grid>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="red">
            Current line
          </Text>
          <Box
            p="md"
            style={PANEL}
            dangerouslySetInnerHTML={{ __html: originalText || 'No current line' }}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Text size="sm" fw={500} mb="xs" c="green">
            Suggested line
          </Text>
          <Box p="md" style={PANEL} dangerouslySetInnerHTML={{ __html: newText }} />
        </Grid.Col>
      </Grid>

      {isPendingFeedback ? (
        <Group justify="flex-end" mt="md">
          <Button color="green" onClick={confirmApprove} loading={isPending} disabled={isStale}>
            Approve and Apply Changes
          </Button>
        </Group>
      ) : null}
    </Box>
  );
}
