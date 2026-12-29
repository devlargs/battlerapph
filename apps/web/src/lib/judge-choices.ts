import type { BattleJudgingEntry } from '@battlerapph/data'

export type JudgeChoice = {
  label: string
  listed: string
}

export const MISSING_JUDGE = 'A missing judge'

export const JUDGES_WORDING = {
  choice: 'Which judge?',
  text: 'What should change?',
  placeholder: 'The judge, who they voted for, and where you saw it if you can…',
  other: 'Something else about the judges',
}

const COMMENT_PREVIEW_MAX = 200

function commentPreview(content: string): string {
  const comment = content.trim()
  if (comment.length <= COMMENT_PREVIEW_MAX) return comment
  return `${comment.slice(0, COMMENT_PREVIEW_MAX).trimEnd()}…`
}

function judgeListed(entry: BattleJudgingEntry, emceeNames: ReadonlyMap<string, string>): string {
  const votes = entry.votedFor.flatMap((id) => emceeNames.get(id) ?? [])
  const vote = votes.length > 0 ? `Voted for ${votes.join(', ')}` : 'No vote listed'
  return [vote, commentPreview(entry.content ?? '')].filter(Boolean).join(' · ')
}

function listedCount(count: number): string {
  if (count === 0) return 'No judges listed yet'
  return `${count} judge${count === 1 ? '' : 's'} listed`
}

export function judgeChoices(
  judging: readonly BattleJudgingEntry[] | null | undefined,
  emceeNames: ReadonlyMap<string, string>,
  resultsHidden: boolean,
): JudgeChoice[] {
  const entries = judging ?? []
  const timesUsed = new Map<string, number>()
  const judges = entries.map((entry) => {
    const label = `Judge ${entry.judge.alias}`
    const times = (timesUsed.get(label) ?? 0) + 1
    timesUsed.set(label, times)
    return {
      label: times === 1 ? label : `${label} (${times})`,
      listed: resultsHidden ? 'Hidden' : judgeListed(entry, emceeNames),
    }
  })
  return [{ label: MISSING_JUDGE, listed: listedCount(entries.length) }, ...judges]
}
