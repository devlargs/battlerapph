import { useState } from 'react';
import { formatTimestamp, youtubeWatchUrl } from '@battlerapph/utils';
import { useQuery } from '@tanstack/react-query';
import { MdAdd, MdDelete, MdPlayArrow } from 'react-icons/md';
import { Link } from 'react-router-dom';
import {
  ActionIcon,
  Alert,
  Anchor,
  Button,
  Group,
  Input,
  Loader,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import { useSaveBattleJudging, type Battle } from '@/api/battles';
import {
  createManualCard,
  getCardErrors,
  isLeftOut,
  loadJudgingCards,
  VOTES_PER_JUDGE,
  type JudgeChoice,
  type JudgingCard,
} from '@/pages/Verses/lib/judging-cards';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';
import { useJudging } from '../store/useJudging';
import { JudgeSelect } from './JudgeSelect';
import classes from './JudgingModal.module.css';

const SOURCE_LABEL = {
  saved: 'Saved',
  transcript: 'From the transcript',
  manual: 'Added by hand',
};

type JudgeCardProps = {
  card: JudgingCard;
  battle: Battle;
  unavailable: JudgeChoice[];
  showErrors: boolean;
  onChange: (patch: Partial<JudgingCard>) => void;
  onRemove: () => void;
};

function JudgeCard({ card, battle, unavailable, showErrors, onChange, onRemove }: JudgeCardProps) {
  const votesNeeded = VOTES_PER_JUDGE[battle.type];
  const errors = showErrors ? getCardErrors(card, votesNeeded) : null;
  const name = card.judge?.name ?? 'this judge';

  const toggleVote = (emceeId: string) => {
    if (card.votedFor.includes(emceeId)) {
      onChange({ votedFor: card.votedFor.filter((id) => id !== emceeId) });
    } else {
      onChange({ votedFor: votesNeeded === 1 ? [emceeId] : [...card.votedFor, emceeId] });
    }
  };

  return (
    <Paper withBorder p="md" radius="md" role="group" aria-label={`Judging by ${name}`}>
      <Stack gap="sm">
        <Group justify="space-between" wrap="nowrap">
          <Group gap="xs">
            <Text size="xs" c="dimmed">
              {SOURCE_LABEL[card.source]}
            </Text>
            {card.time && battle.youtubeId ? (
              <Anchor
                size="xs"
                href={`${youtubeWatchUrl(battle.youtubeId)}&t=${Math.floor(card.time.start)}s`}
                target="_blank"
                rel="noreferrer"
                className={classes.watch}
              >
                <MdPlayArrow size={14} aria-hidden />
                Watch {formatTimestamp(card.time.start)}–{formatTimestamp(card.time.end)}
              </Anchor>
            ) : card.time ? (
              <Text size="xs" c="dimmed">
                {formatTimestamp(card.time.start)}–{formatTimestamp(card.time.end)}
              </Text>
            ) : null}
          </Group>
          <ActionIcon
            variant="subtle"
            color="red"
            aria-label={`Remove ${name}`}
            title="Remove"
            onClick={onRemove}
          >
            <MdDelete size={16} />
          </ActionIcon>
        </Group>

        <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="md">
          <JudgeSelect
            value={card.judge}
            onChange={(judge) => onChange({ judge })}
            unavailable={unavailable}
            error={errors?.judge}
          />
          <Input.Wrapper
            labelElement="div"
            label={
              votesNeeded === 1
                ? 'Voted for'
                : `Voted for (${card.votedFor.length} of ${votesNeeded})`
            }
            error={errors?.votes}
          >
            <Group gap="xs" mb={errors?.votes ? 5 : 0}>
              {battle.emcees.map((emcee) => {
                const isPicked = card.votedFor.includes(emcee.id);
                return (
                  <Button
                    key={emcee.id}
                    variant={isPicked ? 'filled' : 'default'}
                    aria-pressed={isPicked}
                    disabled={!isPicked && votesNeeded > 1 && card.votedFor.length >= votesNeeded}
                    onClick={() => toggleVote(emcee.id)}
                  >
                    {emcee.alias}
                  </Button>
                );
              })}
            </Group>
          </Input.Wrapper>
        </SimpleGrid>

        <Textarea
          label="Comment"
          autosize
          minRows={2}
          maxRows={6}
          value={card.content}
          onChange={(event) => onChange({ content: event.currentTarget.value })}
          error={errors?.content}
        />
      </Stack>
    </Paper>
  );
}

type JudgingFormProps = {
  battle: Battle;
  initialCards: JudgingCard[];
  transcriptFailed: boolean;
  onClose: () => void;
};

function JudgingForm({ battle, initialCards, transcriptFailed, onClose }: JudgingFormProps) {
  const [cards, setCards] = useState(initialCards);
  const [showErrors, setShowErrors] = useState(false);
  const { mutateAsync: saveBattleJudging, isPending } = useSaveBattleJudging();

  const leftOut = cards.filter(isLeftOut).length;
  const toSave = cards.filter((card) => !isLeftOut(card));
  const savedLeft = cards.filter((card) => card.source === 'saved').length;
  const hasChanges = cards.some((card) => card.changed) || savedLeft < battle.judging.length;
  const isEmpty = initialCards.every((card) => card.source === 'manual');

  const updateCard = (key: string, patch: Partial<JudgingCard>) =>
    setCards((current) =>
      current.map((card) => (card.key === key ? { ...card, ...patch, changed: true } : card))
    );

  const handleSave = async () => {
    const votesNeeded = VOTES_PER_JUDGE[battle.type];
    if (toSave.some((card) => Object.values(getCardErrors(card, votesNeeded)).some(Boolean))) {
      setShowErrors(true);
      return;
    }
    try {
      await saveBattleJudging({
        battleId: battle.id,
        judging: toSave.map((card) => ({
          judgeId: card.judge!.id,
          alias: card.judge!.name,
          content: card.content.trim(),
          votedFor: card.votedFor,
        })),
      });
      showSuccessToast('Judges updated successfully!');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Stack gap="md">
      {transcriptFailed ? (
        <Alert color="yellow">
          The transcript could not be loaded, so its comments are missing here. Close this and try
          again, or fill in the judges by hand.
        </Alert>
      ) : isEmpty ? (
        <Text size="sm" c="dimmed">
          To skip the typing, open{' '}
          <Anchor component={Link} to={`/admin/battles/${battle.id}/verses`} onClick={onClose}>
            Edit verses
          </Anchor>
          , select everything one judge says, click Move to judging and save. The comment is then
          ready here.
        </Text>
      ) : null}

      {cards.map((card) => (
        <JudgeCard
          key={card.key}
          card={card}
          battle={battle}
          unavailable={[
            ...battle.emcees.map((emcee) => ({ id: emcee.id, name: emcee.alias })),
            ...cards.flatMap((other) =>
              other.key !== card.key && other.judge ? [other.judge] : []
            ),
          ]}
          showErrors={showErrors && !isLeftOut(card)}
          onChange={(patch) => updateCard(card.key, patch)}
          onRemove={() => setCards((current) => current.filter(({ key }) => key !== card.key))}
        />
      ))}

      <Button
        variant="default"
        leftSection={<MdAdd size={16} />}
        onClick={() => setCards((current) => [...current, createManualCard()])}
        className={classes.add}
      >
        Add a judge
      </Button>

      <Group justify="space-between" className={classes.footer}>
        <Text size="xs" c="dimmed" className={classes.note}>
          {leftOut > 0
            ? `${leftOut} ${leftOut === 1 ? 'comment' : 'comments'} from the transcript not filled in yet. Saving leaves ${leftOut === 1 ? 'it' : 'them'} for next time.`
            : null}
        </Text>
        <Group gap="sm" wrap="nowrap">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={isPending} disabled={!hasChanges}>
            Save
          </Button>
        </Group>
      </Group>
    </Stack>
  );
}

function JudgingContent({ battle, onClose }: { battle: Battle; onClose: () => void }) {
  // Read once per opening: a refetch must not replace what the admin is filling in.
  const { data, isError } = useQuery({
    queryKey: ['judgingCards', battle.id],
    queryFn: () => loadJudgingCards(battle),
    staleTime: Infinity,
    gcTime: 0,
  });

  if (isError) {
    return <Alert color="red">Judging could not be loaded. Close this and try again.</Alert>;
  }
  if (!data) {
    return <Loader size="sm" />;
  }
  return (
    <JudgingForm
      battle={battle}
      initialCards={data.cards}
      transcriptFailed={data.transcriptFailed}
      onClose={onClose}
    />
  );
}

export function JudgingModal() {
  const battle = useJudging((e) => e.battle);
  const close = useJudging((e) => e.close);

  return (
    <Modal
      opened={battle !== null}
      onClose={close}
      title={battle ? `Judging: ${battle.name}` : ''}
      size="xl"
      // Filled-in cards would be lost by a stray click or key.
      closeOnClickOutside={false}
      closeOnEscape={false}
    >
      {battle ? <JudgingContent key={battle.id} battle={battle} onClose={close} /> : null}
    </Modal>
  );
}
