export type BattleOutcome = 'won' | 'lost'

type WithId = { _id: string }

export function groupOutcomes(
  groups: readonly { emcees: readonly WithId[] }[],
  winners: readonly WithId[] | null | undefined,
): (BattleOutcome | null)[] {
  const winnerIds = new Set((winners ?? []).map((winner) => winner._id))
  const won = groups.map(
    ({ emcees }) => emcees.length > 0 && emcees.every((emcee) => winnerIds.has(emcee._id)),
  )
  const isDecided = won.includes(true) && won.includes(false)
  return won.map((isWinner) => {
    if (!isDecided) return null
    return isWinner ? 'won' : 'lost'
  })
}

export function judgesScore(
  winners: readonly WithId[] | null | undefined,
  judging: readonly { votedFor: readonly string[] }[] | null | undefined,
): string | null {
  const winnerIds = new Set((winners ?? []).map((winner) => winner._id))
  const votes = judging ?? []
  const votesFor = votes.filter(({ votedFor }) => votedFor.some((id) => winnerIds.has(id))).length
  return votesFor > 0 ? `${votesFor}-${votes.length - votesFor}` : null
}
