import { useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  CONTRIBUTION_VOTE_MESSAGES,
  type ContributionTally,
  type ContributionVotes,
  contributionVotesQueryKey,
  contributionVotesQueryOptions,
  DataError,
  setContributionVote,
  tallyAfter,
  type VoteValue,
} from '@battlerapph/data'
import { isSupabaseConfigured } from '#/config/supabase'
import { useToast } from '#/hooks/useToast'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation, useApiQuery } from '#/utils/query-helpers'

type Vote = { id: string; value: VoteValue }

export type ContributionVoting = {
  tallyOf: (id: string) => ContributionTally | null
  isError: boolean
  retry: () => void
  vote: (id: string, value: 1 | -1) => void
}

export function useContributionVotes(
  ids: string[],
  { onSaved, onSignInNeeded }: { onSaved?: () => void; onSignInNeeded?: () => void } = {},
): ContributionVoting {
  const userId = useAuthStore((state) => state.userId)
  const showSignIn = useAuthPrompt((state) => state.show)
  const { showError } = useToast()
  const queryClient = useQueryClient()
  const saving = useRef(new Set<string>())
  const queryKey = contributionVotesQueryKey(ids, userId)

  const votes = useApiQuery({
    ...contributionVotesQueryOptions(ids, userId),
    enabled: ids.length > 0 && isSupabaseConfigured(),
    placeholderData: (previous: ContributionVotes | undefined) => previous,
  })

  const save = useApiMutation({
    mutationFn: ({ id, value }: Vote) => setContributionVote(id, value),
    onMutate: async ({ id, value }: Vote) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<ContributionVotes>(queryKey)?.[id]
      const store = (tally: ContributionTally) =>
        queryClient.setQueryData<ContributionVotes>(queryKey, (current) => ({ ...current, [id]: tally }))
      if (previous) store(tallyAfter(previous, value))
      return { previous, store }
    },
    onSuccess: (tally, _vote, context) => {
      context.store(tally)
      onSaved?.()
    },
    onError: (error, _vote, context) => {
      if (context?.previous) context.store(context.previous)
      showError(error instanceof DataError ? error.message : CONTRIBUTION_VOTE_MESSAGES.failed)
    },
    onSettled: (_tally, _error, { id }) => {
      saving.current.delete(id)
    },
  })

  const vote = (id: string, value: 1 | -1) => {
    if (!userId) {
      onSignInNeeded?.()
      showSignIn()
      return
    }
    const tally = votes.data?.[id]
    if (!tally || votes.isPlaceholderData || saving.current.has(id)) return
    saving.current.add(id)
    save.mutate({ id, value: tally.mine === value ? 0 : value })
  }

  return {
    tallyOf: (id) => votes.data?.[id] ?? null,
    isError: votes.isError,
    retry: () => void votes.refetch(),
    vote,
  }
}
