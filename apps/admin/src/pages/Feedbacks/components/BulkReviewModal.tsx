import { useEffect, useState } from 'react';
import { unslugify } from 'largs-utils';
import { Alert, Badge, Box, Button, Group, Loader, Modal, Paper, Stack, Text } from '@mantine/core';
import type { Feedback } from '@/api/feedbacks';
import { fetchVenueCorrection, suggestedVenueName } from '@/api/venueCorrections';
import { getErrorMessage } from '@/utils/handleApiError';
import { parseLineCorrection } from '@/utils/lineCorrection';
import { showSuccessToast } from '@/utils/showSuccessToast';
import {
  acceptSummary,
  feedbackFieldToLabel,
  feedbackKind,
  type ReviewedFeedback,
} from '../lib/acceptFeedback';
import {
  bulkAcceptRequests,
  planBulkAccept,
  runBulkAccept,
  runBulkReject,
  type BulkRefusal,
} from '../lib/bulkReview';
import type { BulkAction } from './BulkReviewBar';

interface BulkReviewModalProps {
  /** Null while closed. */
  action: BulkAction | null;
  rows: Feedback[];
  onClose: () => void;
  /** Ids of the rows that were reviewed; the others stay picked. */
  onApplied: (ids: string[]) => void;
}

type Review =
  | { step: 'checking' }
  | { step: 'ready'; rows: ReviewedFeedback[]; leftOut: BulkRefusal[] }
  | { step: 'applying'; rows: ReviewedFeedback[]; leftOut: BulkRefusal[] }
  | { step: 'done'; applied: number; refused: BulkRefusal[] };

export const rowLabel = (row: Feedback) => {
  const about = row.slug ? unslugify(row.slug) : 'Untitled';
  if (feedbackKind(row) === 'line') {
    return `${about} · ${row.items.length} ${row.items.length === 1 ? 'line' : 'lines'}`;
  }
  return row.field ? `${about} · ${feedbackFieldToLabel(row.field)}` : about;
};

const rejectSummary = (row: Feedback) =>
  feedbackKind(row) === 'line'
    ? `${row.items.length === 1 ? 'The correction is' : `These ${row.items.length} corrections are`} rejected. No line changes.`
    : 'Marked rejected. Nothing changes on the site.';

/**
 * Venue corrections need a lookup to say what they change. Rows whose lookup
 * fails are left out, so nothing is applied that the admin did not read.
 */
async function withVenues(rows: Feedback[]) {
  const checked: ReviewedFeedback[] = [];
  const leftOut: BulkRefusal[] = [];
  for (const row of rows) {
    if (!suggestedVenueName(row)) {
      checked.push(row);
      continue;
    }
    try {
      checked.push({ ...row, venue: await fetchVenueCorrection(row) });
    } catch (error) {
      leftOut.push({ row, reason: getErrorMessage(error, 'Could not check the venue') });
    }
  }
  return { rows: checked, leftOut };
}

function Suggestion({ row }: { row: Feedback }) {
  if (feedbackKind(row) === 'line') {
    return (
      <Stack gap={6}>
        {row.items.map(({ id, content }) => {
          const line = parseLineCorrection(content);
          return line ? (
            <Box key={id} fz="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              <Text span size="sm" c="dimmed" td="line-through">
                {line.original}
              </Text>
              <Text size="sm" fw={600}>
                {line.suggested}
              </Text>
            </Box>
          ) : null;
        })}
      </Stack>
    );
  }
  if (feedbackKind(row) === 'avatar') {
    return (
      <Text size="sm" c="dimmed">
        A new picture. Open View to see it.
      </Text>
    );
  }
  return (
    <Text size="sm" lineClamp={4} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
      {row.content}
    </Text>
  );
}

function Refusals({ title, refusals }: { title: string; refusals: BulkRefusal[] }) {
  return (
    <Alert color="red" variant="light" title={title}>
      <Stack gap={4}>
        {refusals.map(({ row, reason }) => (
          <Text key={row.id} size="sm">
            <Text span fw={600} size="sm">
              {rowLabel(row)}
            </Text>
            : {reason}
          </Text>
        ))}
      </Stack>
    </Alert>
  );
}

/**
 * The one read-through before a bulk accept or reject: every picked row, what was
 * suggested and what the action does. Nothing is sent until the admin confirms.
 */
export function BulkReviewModal({ action, rows, onClose, onApplied }: BulkReviewModalProps) {
  const [review, setReview] = useState<Review>({ step: 'checking' });

  useEffect(() => {
    if (!action) return;
    let live = true;
    setReview({ step: 'checking' });
    (action === 'accept'
      ? withVenues(rows)
      : Promise.resolve({ rows: rows as ReviewedFeedback[], leftOut: [] })
    ).then((checked) => live && setReview({ step: 'ready', ...checked }));
    return () => {
      live = false;
    };
    // Checked once per opening (not on `rows`): rows reviewed meanwhile must not change what was read.
  }, [action]);

  const accepting = action === 'accept';
  const verb = accepting ? 'Accept' : 'Reject';

  const apply = async () => {
    if (review.step !== 'ready') return;
    setReview({ ...review, step: 'applying' });
    const result = await (accepting ? runBulkAccept(review.rows) : runBulkReject(review.rows));
    onApplied(result.applied);
    const refused = [...review.leftOut, ...result.refused];
    if (!refused.length) {
      showSuccessToast(`${result.applied.length} ${accepting ? 'accepted' : 'rejected'}`);
      onClose();
      return;
    }
    setReview({ step: 'done', applied: result.applied.length, refused });
  };

  const requests =
    review.step === 'ready' || review.step === 'applying'
      ? accepting
        ? bulkAcceptRequests(planBulkAccept(review.rows))
        : review.rows.length
          ? 1
          : 0
      : 0;

  return (
    <Modal
      opened={action !== null}
      onClose={review.step === 'applying' ? () => {} : onClose}
      closeOnClickOutside={review.step !== 'applying'}
      withCloseButton={review.step !== 'applying'}
      title={
        review.step === 'done'
          ? `${review.applied} ${accepting ? 'accepted' : 'rejected'}, ${review.refused.length} refused`
          : `${verb} ${rows.length} ${rows.length === 1 ? 'item' : 'items'}`
      }
      size="lg"
    >
      {review.step === 'checking' ? (
        <Group gap="sm" py="md">
          <Loader size="sm" />
          <Text size="sm">Checking the venues these corrections name…</Text>
        </Group>
      ) : review.step === 'done' ? (
        <Stack gap="md">
          <Refusals title="These stay pending and picked" refusals={review.refused} />
          <Group justify="flex-end">
            <Button onClick={onClose}>Close</Button>
          </Group>
        </Stack>
      ) : (
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Read each one. {verb} applies all of them at once
            {requests ? ` in ${requests} ${requests === 1 ? 'request' : 'requests'}` : ''}.
          </Text>
          <Stack gap="xs" mah="55vh" style={{ overflowY: 'auto' }}>
            {review.rows.map((row) => (
              <Paper key={row.id} withBorder p="sm">
                <Stack gap={6}>
                  <Group gap="xs" wrap="nowrap">
                    <Badge size="xs" variant="light" color="gray">
                      {row.page}
                    </Badge>
                    <Text size="sm" fw={600} truncate>
                      {rowLabel(row)}
                    </Text>
                  </Group>
                  <Suggestion row={row} />
                  <Text size="xs" c={accepting ? 'green' : 'red'}>
                    {accepting ? acceptSummary(row) : rejectSummary(row)}
                  </Text>
                </Stack>
              </Paper>
            ))}
          </Stack>
          {review.leftOut.length ? (
            <Refusals title="Left out: could not be checked" refusals={review.leftOut} />
          ) : null}
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose} disabled={review.step === 'applying'}>
              Cancel
            </Button>
            <Button
              color={accepting ? 'green' : 'red'}
              loading={review.step === 'applying'}
              disabled={!review.rows.length}
              onClick={() => void apply()}
            >
              {verb} {review.rows.length}
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
