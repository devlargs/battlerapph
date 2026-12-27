import { useQueryClient } from '@tanstack/react-query'
import {
  BATTLE_VOTE_MESSAGES,
  type BattleVotes,
  battleVotesQueryKey,
  battleVotesQueryOptions,
  DataError,
  setBattleVote,
  votesAfter,
} from '@battlerapph/data'
import { useToast } from '#/hooks/useToast'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'
import { useApiMutation, useApiQuery } from '#/utils/query-helpers'

export function useBattleVotes(battleId: string) {
  const userId = useAuthStore((state) => state.userId)
  const showSignIn = useAuthPrompt((state) => state.show)
  const { showError } = useToast()
  const queryClient = useQueryClient()
  const queryKey = battleVotesQueryKey(battleId, userId)

  const tally = useApiQuery({
    ...battleVotesQueryOptions(battleId, userId),
    enabled: Boolean(battleId),
  })

  const save = useApiMutation({
    mutationFn: (emceeId: string | null) => setBattleVote(battleId, emceeId),
    onMutate: async (emceeId: string | null) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<BattleVotes>(queryKey)
      if (previous) queryClient.setQueryData(queryKey, votesAfter(previous, emceeId))
      return { previous, queryKey }
    },
    onSuccess: (votes, _emceeId, context) => {
      queryClient.setQueryData(context.queryKey, votes)
    },
    onError: (error, _emceeId, context) => {
      if (context) queryClient.setQueryData(context.queryKey, context.previous)
      showError(error instanceof DataError ? error.message : BATTLE_VOTE_MESSAGES.failed)
    },
  })

  const vote = (emceeId: string) => {
    if (!userId) {
      showSignIn()
      return
    }
    if (!tally.data || save.isPending) return
    save.mutate(tally.data.mine === emceeId ? null : emceeId)
  }

  return {
    votes: tally.data ?? null,
    isSignedIn: Boolean(userId),
    isError: tally.isError,
    isSaving: save.isPending,
    retry: () => void tally.refetch(),
    vote,
  }
}
