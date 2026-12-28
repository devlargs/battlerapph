import { useMemo, useState } from 'react';
import { battleRoundName, formatTimestamp } from '@battlerapph/utils';
import { LuChevronRight } from 'react-icons/lu';
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Loader,
  SegmentedControl,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core';
import {
  useLineCorrectionsQuery,
  useReviewLineCorrections,
  type Feedback,
  type LineCorrectionDecision,
} from '@/api/feedbacks';
import type { VerseLineJson } from '@/types/database';
import { getErrorMessage, handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import {
  applyLabel,
  buildReview,
  diffWords,
  type CorrectionChange,
  type Decision,
  type DiffPart,
} from '../lib/correctionDiff';
import classes from './LineCorrectionsReview.module.css';

const STATUS_COLOR = { approved: 'green', rejected: 'red', withdrawn: 'gray', pending: 'yellow' };

const count = (total: number, noun: string) => `${total} ${noun}${total === 1 ? '' : 's'}`;

function Side({
  number,
  parts,
  kind,
}: {
  number: number | null;
  parts: DiffPart[];
  kind?: 'removed' | 'added';
}) {
  const Mark = kind === 'removed' ? 'del' : 'ins';
  return (
    <div className={`${classes.pane} ${kind ? classes[kind] : ''}`}>
      <span className={classes.number}>{number}</span>
      <span className={classes.sign}>{kind && (kind === 'removed' ? '−' : '+')}</span>
      <span className={classes.text}>
        {parts.map((part, index) =>
          part.changed ? <Mark key={index}>{part.text}</Mark> : <span key={index}>{part.text}</span>
        )}
      </span>
    </div>
  );
}

function UnchangedLines({ start, lines }: { start: number; lines: VerseLineJson[] }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <UnstyledButton
        className={classes.gap}
        aria-expanded={opened}
        onClick={() => setOpened(!opened)}
      >
        <LuChevronRight size={14} aria-hidden />
        {count(lines.length, 'unchanged line')}
      </UnstyledButton>
      {opened &&
        lines.map((line, index) => {
          const parts = [{ text: line.text, changed: false }];
          return (
            <div key={line.uid ?? line.id} className={`${classes.row} ${classes.context}`}>
              <Side number={start + index} parts={parts} />
              <Side number={start + index} parts={parts} />
            </div>
          );
        })}
    </>
  );
}

function Change({
  change,
  decision,
  disabled,
  onDecide,
}: {
  change: CorrectionChange;
  decision: Decision;
  disabled: boolean;
  onDecide: (decision: Decision) => void;
}) {
  const { line, number, correction, status } = change;
  const isPending = status === 'pending';
  const name = number === null ? 'Correction without a line' : `Line ${number}`;
  const place = line
    ? [
        formatTimestamp(line.timestamp),
        line.speaker,
        line.roundNumber === null ? '' : battleRoundName(line.roundNumber),
      ].filter(Boolean)
    : [];
  const notes = [
    line?.hidden && 'Hidden from the site.',
    change.canApprove && change.hasRhymeTags && 'Approving removes its rhyme tags.',
    change.canApprove &&
      change.annotationCount > 0 &&
      `${count(change.annotationCount, 'annotation')} on this line; check afterwards.`,
  ].filter(Boolean);
  const diff = correction && diffWords(correction.original, correction.suggested);

  return (
    <section
      className={classes.change}
      aria-label={name}
      data-decision={isPending ? decision : undefined}
    >
      <div className={classes.changeHead}>
        <Box>
          <Text size="sm" fw={600}>
            {name}
            <Text span size="sm" c="dimmed" fw={400}>
              {place.map((part) => ` · ${part}`).join('')}
            </Text>
          </Text>
          {notes.length > 0 && (
            <Text size="xs" c="dimmed">
              {notes.join(' ')}
            </Text>
          )}
        </Box>
        {isPending ? (
          <SegmentedControl
            size="xs"
            aria-label={`Decision for ${name.toLowerCase()}`}
            value={decision}
            disabled={disabled}
            onChange={(value) => onDecide(value as Decision)}
            data={[
              { value: 'approve', label: 'Approve', disabled: !change.canApprove },
              { value: 'reject', label: 'Reject' },
              { value: 'later', label: 'Later' },
            ]}
          />
        ) : (
          <Badge color={STATUS_COLOR[status]} variant="light" size="sm">
            {status}
          </Badge>
        )}
      </div>
      {isPending && !change.canApprove && (
        <Alert color="yellow" radius={0} py="xs" title="This correction can no longer be applied">
          <Text size="sm" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {!correction
              ? 'It is not a line correction.'
              : line
                ? `The line was edited since and now reads “${line.text}”.`
                : 'This battle no longer has that line.'}
          </Text>
        </Alert>
      )}
      {diff ? (
        <div className={classes.row}>
          <Side number={number} parts={diff.before} kind="removed" />
          <Side number={number} parts={diff.after} kind="added" />
        </div>
      ) : (
        <Side number={null} parts={[{ text: change.content, changed: false }]} />
      )}
    </section>
  );
}

/** One user's line corrections of one battle as a side-by-side diff, reviewed and saved together. */
export function LineCorrectionsReview({
  feedback,
  onDone,
}: {
  feedback: Feedback;
  onDone: () => void;
}) {
  const ids = useMemo(() => feedback.items.map((item) => item.id), [feedback]);
  const { data, isPending, isFetching, error, refetch } = useLineCorrectionsQuery(
    feedback.pageId,
    ids
  );
  const { mutateAsync: review, isPending: isSaving } = useReviewLineCorrections();
  const [chosen, setChosen] = useState<Record<string, Decision>>({});
  const sections = useMemo(() => (data ? buildReview(data) : []), [data]);

  if (isPending) {
    return <Loader size="sm" />;
  }
  if (!data) {
    return (
      <Alert color="red" title="Could not load the corrections">
        <Text size="sm" mb="sm">
          {getErrorMessage(error, 'Check your connection and try again.')}
        </Text>
        <Button size="xs" variant="default" loading={isFetching} onClick={() => refetch()}>
          Try again
        </Button>
      </Alert>
    );
  }

  const changes = sections.flatMap((section) =>
    section.type === 'change' ? [section.change] : []
  );
  const waiting = changes.filter((change) => change.status === 'pending');
  const decisionOf = (change: CorrectionChange): Decision => {
    const decision = chosen[change.id] ?? 'approve';
    return decision === 'approve' && !change.canApprove ? 'later' : decision;
  };
  const decisions = waiting.flatMap((change): LineCorrectionDecision[] => {
    const decision = decisionOf(change);
    return decision === 'later'
      ? []
      : [{ id: change.id, decision, suggested: change.correction?.suggested }];
  });
  const approving = decisions.filter(({ decision }) => decision === 'approve').length;
  const rejecting = decisions.length - approving;
  const later = waiting.length - decisions.length;
  const isBusy = isSaving || isFetching;
  const decideAll = (decision: Decision) =>
    setChosen(Object.fromEntries(waiting.map(({ id }) => [id, decision])));

  const { firstName, lastName } = feedback.createdBy ?? {};
  const sender = [firstName, lastName].filter(Boolean).join(' ') || 'Anonymous';

  const apply = async () => {
    try {
      await review({ battleId: feedback.pageId, decisions });
      showSuccessToast(
        [approving && `${approving} approved`, rejecting && `${rejecting} rejected`]
          .filter(Boolean)
          .join(', ')
      );
      onDone();
    } catch (error) {
      handleApiError(error, 'Could not save the review');
      const { data: fresh } = await refetch();
      const read = new Map(data.items.map((item) => [item.id, item.content]));
      const changed = (fresh?.items ?? []).filter((item) => item.content !== read.get(item.id));
      // A text the admin has not read yet is never left on Approve.
      setChosen((current) => ({
        ...current,
        ...Object.fromEntries(changed.map((item) => [item.id, 'later' as const])),
      }));
    }
  };

  return (
    <Box>
      <Group justify="space-between" mb="md">
        <Box>
          <Title order={3}>{count(changes.length, 'line correction')}</Title>
          <Text size="sm" c="dimmed">
            From {sender}
            {data.battle ? '' : ' · This battle no longer exists'}
          </Text>
        </Box>
        {waiting.length > 1 && (
          <Button.Group>
            {(['approve', 'reject', 'later'] as const).map((decision) => (
              <Button
                key={decision}
                size="xs"
                variant="default"
                disabled={isBusy}
                onClick={() => decideAll(decision)}
              >
                {{ approve: 'Approve all', reject: 'Reject all', later: 'All later' }[decision]}
              </Button>
            ))}
          </Button.Group>
        )}
      </Group>

      <div className={classes.diff}>
        <div className={classes.sides}>
          <span>Current</span>
          <span>Suggested</span>
        </div>
        {sections.map((section) =>
          section.type === 'gap' ? (
            <UnchangedLines
              key={`gap-${section.start}`}
              start={section.start}
              lines={section.lines}
            />
          ) : (
            <Change
              key={section.change.id}
              change={section.change}
              decision={decisionOf(section.change)}
              disabled={isBusy}
              onDecide={(decision) => setChosen({ ...chosen, [section.change.id]: decision })}
            />
          )
        )}
      </div>

      {waiting.length > 0 && (
        <div className={classes.footer}>
          <Text size="sm" c="dimmed">
            {later > 0 ? `${count(later, 'correction')} will stay pending` : ''}
          </Text>
          <Button
            color={approving ? 'green' : 'red'}
            loading={isBusy}
            disabled={decisions.length === 0}
            onClick={apply}
          >
            {applyLabel(approving, rejecting)}
          </Button>
        </div>
      )}
    </Box>
  );
}
