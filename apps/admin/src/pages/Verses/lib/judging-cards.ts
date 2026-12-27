import type { BattleType } from '@battlerapph/utils';
import { fetchBattleVerses, fetchJudgeNames, type Battle } from '@/api/battles';
import { findJudgeByName } from '@/api/judges';
import { getJudgeComments, isCommentUsed, toPlainComment } from './judging-lines';

/** `id` is null for a judge that is created on save. */
export type JudgeChoice = { id: string | null; name: string };

export type JudgingCard = {
  key: string;
  source: 'saved' | 'transcript' | 'manual';
  /** When the comment is said in the video, in seconds. */
  time: { start: number; end: number } | null;
  judge: JudgeChoice | null;
  votedFor: string[];
  content: string;
  /** Whether the admin changed it; a transcript card they did not is left out of the save. */
  changed: boolean;
};

/** As many as the battle type has winners; `save_battle_judging` enforces the same. */
export const VOTES_PER_JUDGE: Record<BattleType, number> = {
  ONE_VS_ONE: 1,
  ONE_VS_ONE_VS_ONE: 1,
  TWO_VS_TWO: 2,
  THREE_VS_THREE: 3,
  FIVE_VS_FIVE: 5,
  ROYAL_RUMBLE: 1,
};

let manualCards = 0;

export function createManualCard(): JudgingCard {
  manualCards += 1;
  return {
    key: `manual-${manualCards}`,
    source: 'manual',
    time: null,
    judge: null,
    votedFor: [],
    content: '',
    changed: false,
  };
}

export const isLeftOut = (card: JudgingCard) => card.source === 'transcript' && !card.changed;

export function getCardErrors(card: JudgingCard, votesNeeded: number) {
  const missingVotes = votesNeeded - card.votedFor.length;
  return {
    judge: card.judge ? null : 'Pick a judge',
    votes:
      missingVotes === 0
        ? null
        : votesNeeded === 1
          ? 'Pick who they voted for'
          : `Pick ${missingVotes} more`,
    content: card.content.trim() ? null : 'Add a comment',
  };
}

/** The battle's saved judges, then the comments in its transcript no saved judge has yet. */
export async function loadJudgingCards(
  battle: Battle
): Promise<{ cards: JudgingCard[]; transcriptFailed: boolean }> {
  const [names, transcript] = await Promise.all([
    fetchJudgeNames(battle.judging.map((entry) => entry.judgeId)),
    fetchBattleVerses(battle.id).then(
      (verses) => ({ lines: verses?.verses ?? [], failed: false }),
      () => ({ lines: [], failed: true })
    ),
  ]);

  const battlerIds = new Set(battle.emcees.map((emcee) => emcee.id));
  const saved = battle.judging.map((entry): JudgingCard => ({
    key: `saved-${entry.judgeId}`,
    source: 'saved',
    time: null,
    judge: { id: entry.judgeId, name: names.get(entry.judgeId) ?? 'Unknown judge' },
    votedFor: entry.votedFor.filter((id) => battlerIds.has(id)),
    content: toPlainComment(entry.content),
    changed: false,
  }));

  const comments = getJudgeComments(
    [...transcript.lines].sort((a, b) => a.id - b.id),
    battle.emcees.map((emcee) => emcee.alias)
  ).filter(
    (comment) =>
      !isCommentUsed(
        comment,
        saved.map((card) => ({ name: card.judge!.name, content: card.content }))
      )
  );
  const drafts = await Promise.all(
    comments.map(async (comment, index): Promise<JudgingCard> => {
      const { name } = comment;
      return {
        key: `transcript-${index}`,
        source: 'transcript',
        time: { start: comment.start, end: comment.end },
        judge: name
          ? ((await findJudgeByName(name).catch(() => null)) ?? { id: null, name })
          : null,
        votedFor: [],
        content: comment.lines.join(' '),
        changed: false,
      };
    })
  );

  const cards = [...saved, ...drafts];
  return {
    cards: cards.length > 0 ? cards : [createManualCard()],
    transcriptFailed: transcript.failed,
  };
}
