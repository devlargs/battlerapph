import { useCallback, useRef, useState } from 'react'

import {
  type LineCorrectionFailure,
  lineCorrectionMessage,
  type LyricLine,
  submitLineCorrection,
} from '@battlerapph/data'
import { useToast } from '#/hooks/useToast'
import { getRecaptchaToken } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'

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

export function useLineCorrections(battleId: string) {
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
    [battleId, setLine, toast],
  )

  const statusOf = useCallback(
    (lineId: number): LineCorrectionStatus | null => lines.get(lineId)?.status ?? null,
    [lines],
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
