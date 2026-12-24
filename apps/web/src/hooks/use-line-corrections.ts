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

export type LineCorrectionStatus = 'sending' | 'pending' | 'failed'

export type SendLineCorrection = (line: LyricLine, suggested: string) => void

type LineState =
  | { status: 'sending' }
  | { status: 'pending' }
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
  const waitingIds = useMemo(() => {
    const ids = new Set<number>()
    if (!waiting?.length) return ids
    for (const line of transcript) {
      if (waiting.some((correction) => isForLine(correction, line))) ids.add(line.id)
    }
    return ids
  }, [waiting, transcript])

  const [lines, setLines] = useState<ReadonlyMap<number, LineState>>(() => new Map())
  const sending = useRef(new Set<number>())
  const toast = useToast()

  const setLine = useCallback((lineId: number, state: LineState) => {
    setLines((current) => new Map(current).set(lineId, state))
  }, [])

  const send = useCallback<SendLineCorrection>(
    (line, suggested) => {
      if (sending.current.has(line.id)) return
      sending.current.add(line.id)
      setLine(line.id, { status: 'sending' })

      const settle = async () => {
        const recaptchaToken = await getRecaptchaToken('line_correction')
        const result = await submitLineCorrection({
          battleId,
          line,
          suggested,
          recaptchaToken,
        }).catch(() => 'network_error' as const)
        sending.current.delete(line.id)

        if (result === 'ok' || result === 'duplicate') {
          const sender = useAuthStore.getState().userId
          if (sender) {
            queryClient.setQueryData(
              myPendingLineCorrectionsQueryOptions(battleId, sender).queryKey,
              (current) => [...(current ?? []), { lineId: line.id, lineUid: line.uid ?? null }],
            )
          }
        }
        if (result === 'ok') {
          setLine(line.id, { status: 'pending' })
          return
        }
        if (result === 'duplicate') {
          setLine(line.id, { status: 'pending' })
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

  const statusOf = useCallback(
    (lineId: number): LineCorrectionStatus | null =>
      lines.get(lineId)?.status ?? (waitingIds.has(lineId) ? 'pending' : null),
    [lines, waitingIds],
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

  return { send, statusOf, draftFor }
}
