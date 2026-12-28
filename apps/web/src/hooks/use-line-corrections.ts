import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, useRef, useState } from 'react'

import {
  type LineCorrectionFailure,
  lineCorrectionMessage,
  type LyricLine,
  myPendingLineCorrectionsQueryOptions,
  type PendingLineCorrection,
  submitLineCorrection,
  updateLineCorrection,
  withdrawFeedback,
} from '@battlerapph/data'
import { useToast } from '#/hooks/useToast'
import { getRecaptchaToken } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

export type LineCorrectionDraft = {
  suggested: string
  failure: LineCorrectionFailure
}

export type LineCorrection = {
  status: 'pending' | 'failed'
  suggested: string | null
}

export type SendLineCorrection = (line: LyricLine, suggested: string) => void

export type LineCorrections = ReturnType<typeof useLineCorrections>

type LineState =
  | { status: 'pending'; suggested: string | null }
  | { status: 'withdrawn' }
  | ({ status: 'failed' } & LineCorrectionDraft)

type LineAction = { suggested: string | null; done: Promise<void> }

const WITHDRAW_FAILED = 'Could not withdraw your correction. Check your connection and try again.'

type CorrectableLine = Pick<LyricLine, 'id' | 'uid'>

// Same rule as the submit function: a correction follows its line's uid, and
// falls back to the line number when either side has none.
function isForLine(correction: PendingLineCorrection, line: CorrectableLine): boolean {
  return correction.lineUid !== null && line.uid
    ? correction.lineUid === line.uid
    : correction.lineId === line.id
}

export function useLineCorrections(battleId: string, transcript: readonly CorrectableLine[]) {
  const userId = useAuthStore((state) => state.userId)
  const queryClient = useQueryClient()
  const { data: waiting } = useQuery(myPendingLineCorrectionsQueryOptions(battleId, userId))
  const waitingByLine = useMemo(() => {
    const byLine = new Map<number, string>()
    if (!waiting?.length) return byLine
    for (const line of transcript) {
      const correction = waiting.find((candidate) => isForLine(candidate, line))
      if (correction) byLine.set(line.id, correction.suggested)
    }
    return byLine
  }, [waiting, transcript])

  const [lines, setLines] = useState<ReadonlyMap<number, LineState>>(() => new Map())
  const actions = useRef(new Map<number, LineAction>())
  const unsent = useRef(new Map<number, string>())
  const toast = useToast()

  const setLine = useCallback((lineId: number, state: LineState | null) => {
    setLines((current) => {
      const next = new Map(current)
      if (state) next.set(lineId, state)
      else next.delete(lineId)
      return next
    })
  }, [])

  const enqueue = useCallback(
    (lineId: number, suggested: string | null, run: (isLatest: () => boolean) => Promise<void>) => {
      const previous = actions.current.get(lineId)?.done ?? Promise.resolve()
      const action: LineAction = { suggested, done: previous }
      const isLatest = () => actions.current.get(lineId) === action
      actions.current.set(lineId, action)
      action.done = previous
        .then(() => run(isLatest))
        .finally(() => {
          if (isLatest()) actions.current.delete(lineId)
        })
    },
    [],
  )

  const changeWaiting = useCallback(
    (change: (waiting: PendingLineCorrection[]) => PendingLineCorrection[]) => {
      const sender = useAuthStore.getState().userId
      if (!sender) return
      const { queryKey } = myPendingLineCorrectionsQueryOptions(battleId, sender)
      queryClient.setQueryData(queryKey, (current) => change(current ?? []))
    },
    [battleId, queryClient],
  )

  const findWaiting = useCallback(
    async (line: CorrectableLine): Promise<{ id: string } | null> => {
      const options = myPendingLineCorrectionsQueryOptions(battleId, useAuthStore.getState().userId)
      const known = queryClient.getQueryData(options.queryKey)?.find((item) => isForLine(item, line))
      if (!known) return null
      if (known.id) return { id: known.id }
      const stored = await queryClient.fetchQuery({ ...options, staleTime: 0 })
      const id = stored.find((item) => isForLine(item, line))?.id
      return id ? { id } : null
    },
    [battleId, queryClient],
  )

  const send = useCallback<SendLineCorrection>(
    (line, suggested) => {
      const accepted = suggested.trim()
      if (actions.current.get(line.id)?.suggested === accepted) return
      unsent.current.delete(line.id)
      setLine(line.id, { status: 'pending', suggested: accepted })

      const update = async (id: string, isLatest: () => boolean) => {
        const result = await updateLineCorrection({ id, originalText: line.text, suggested })
        if (result === 'ok') {
          changeWaiting((current) =>
            current.map((item) => (item.id === id ? { ...item, suggested: accepted } : item)),
          )
          return
        }
        if (result === 'not_pending') {
          changeWaiting((current) => current.filter((item) => item.id !== id))
        }
        if (!isLatest()) return
        unsent.current.set(line.id, suggested)
        setLine(line.id, null)
        toast.showError(lineCorrectionMessage(result))
      }

      const submit = async (isLatest: () => boolean) => {
        const recaptchaToken = await getRecaptchaToken('line_correction')
        const result = await submitLineCorrection({ battleId, line, suggested, recaptchaToken }).catch(
          () => 'network_error' as const,
        )
        if (result === 'ok') {
          changeWaiting((current) => [
            ...current,
            { id: null, lineId: line.id, lineUid: line.uid ?? null, suggested: accepted },
          ])
          return
        }
        if (result === 'duplicate') {
          if (isLatest()) {
            setLine(line.id, { status: 'pending', suggested: null })
            toast.showWarning(lineCorrectionMessage(result))
          }
          const { queryKey } = myPendingLineCorrectionsQueryOptions(battleId, useAuthStore.getState().userId)
          await queryClient.invalidateQueries({ queryKey })
          return
        }
        if (!isLatest()) return
        setLine(line.id, { status: 'failed', suggested, failure: result })
        toast.showError(lineCorrectionMessage(result))
        if (result === 'unauthorized') useAuthPrompt.getState().show()
      }

      enqueue(line.id, accepted, async (isLatest) => {
        try {
          const waitingCorrection = await findWaiting(line)
          if (waitingCorrection) await update(waitingCorrection.id, isLatest)
          else await submit(isLatest)
        } catch {
          if (!isLatest()) return
          unsent.current.set(line.id, suggested)
          setLine(line.id, null)
          toast.showError(lineCorrectionMessage('network_error'))
        }
      })
    },
    [battleId, changeWaiting, enqueue, findWaiting, queryClient, setLine, toast],
  )

  const withdraw = useCallback(
    (line: CorrectableLine) => {
      unsent.current.delete(line.id)
      setLine(line.id, { status: 'withdrawn' })

      enqueue(line.id, null, async (isLatest) => {
        try {
          const waitingCorrection = await findWaiting(line)
          if (!waitingCorrection) return
          const result = await withdrawFeedback(waitingCorrection.id)
          if (result.ok || result.reason === 'not_withdrawable') {
            changeWaiting((current) => current.filter((item) => item.id !== waitingCorrection.id))
          }
          if (result.ok || !isLatest()) return
          setLine(line.id, null)
          toast.showError(
            result.reason === 'not_withdrawable' ? lineCorrectionMessage('not_pending') : WITHDRAW_FAILED,
          )
        } catch {
          if (!isLatest()) return
          setLine(line.id, null)
          toast.showError(WITHDRAW_FAILED)
        }
      })
    },
    [changeWaiting, enqueue, findWaiting, setLine, toast],
  )

  const correctionOf = useCallback(
    (lineId: number): LineCorrection | null => {
      const sent = lines.get(lineId)
      if (sent?.status === 'withdrawn') return null
      const waitingText = waitingByLine.get(lineId) ?? null
      if (sent) return { status: sent.status, suggested: sent.suggested ?? waitingText }
      return waitingText === null ? null : { status: 'pending', suggested: waitingText }
    },
    [lines, waitingByLine],
  )

  const draftFor = useCallback(
    (lineId: number): LineCorrectionDraft | null => {
      const state = lines.get(lineId)
      return state?.status === 'failed'
        ? { suggested: state.suggested, failure: state.failure }
        : null
    },
    [lines],
  )

  const unsentFor = useCallback((lineId: number) => unsent.current.get(lineId) ?? null, [])

  const keepUnsent = useCallback((lineId: number, text: string | null) => {
    if (text === null) unsent.current.delete(lineId)
    else unsent.current.set(lineId, text)
  }, [])

  return { send, withdraw, correctionOf, draftFor, unsentFor, keepUnsent }
}
