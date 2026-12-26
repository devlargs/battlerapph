import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, useRef, useState } from 'react'

import {
  type LineCorrectionFailure,
  lineCorrectionMessage,
  type LyricLine,
  myPendingLineCorrectionsQueryOptions,
  type PendingLineCorrection,
  submitLineCorrection,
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
  status: 'sending' | 'pending' | 'failed'
  suggested: string | null
}

export type SendLineCorrection = (line: LyricLine, suggested: string) => void

export type LineCorrections = ReturnType<typeof useLineCorrections>

type LineState =
  | { status: 'sending'; suggested: string }
  | { status: 'pending'; suggested: string | null }
  | ({ status: 'failed' } & LineCorrectionDraft)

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
  const sending = useRef(new Set<number>())
  const unsent = useRef(new Map<number, string>())
  const toast = useToast()

  const setLine = useCallback((lineId: number, state: LineState) => {
    setLines((current) => new Map(current).set(lineId, state))
  }, [])

  const send = useCallback<SendLineCorrection>(
    (line, suggested) => {
      if (sending.current.has(line.id)) return
      sending.current.add(line.id)
      unsent.current.delete(line.id)
      setLine(line.id, { status: 'sending', suggested })

      const settle = async () => {
        const recaptchaToken = await getRecaptchaToken('line_correction')
        const result = await submitLineCorrection({
          battleId,
          line,
          suggested,
          recaptchaToken,
        }).catch(() => 'network_error' as const)
        sending.current.delete(line.id)

        const sender = useAuthStore.getState().userId
        const { queryKey } = myPendingLineCorrectionsQueryOptions(battleId, sender)
        if (result === 'ok') {
          const accepted = suggested.trim()
          if (sender) {
            queryClient.setQueryData(queryKey, (current) => [
              ...(current ?? []),
              { lineId: line.id, lineUid: line.uid ?? null, suggested: accepted },
            ])
          }
          setLine(line.id, { status: 'pending', suggested: accepted })
          return
        }
        if (result === 'duplicate') {
          void queryClient.invalidateQueries({ queryKey })
          setLine(line.id, { status: 'pending', suggested: null })
          toast.showWarning(lineCorrectionMessage(result))
          return
        }
        setLine(line.id, { status: 'failed', suggested, failure: result })
        toast.showError(lineCorrectionMessage(result))
        if (result === 'unauthorized') useAuthPrompt.getState().show()
      }
      void settle()
    },
    [battleId, queryClient, setLine, toast],
  )

  const correctionOf = useCallback(
    (lineId: number): LineCorrection | null => {
      const sent = lines.get(lineId)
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

  return { send, correctionOf, draftFor, unsentFor, keepUnsent }
}
