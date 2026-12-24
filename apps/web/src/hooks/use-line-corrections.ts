import { useCallback, useRef, useState } from 'react'

import {
  type LineCorrectionResult,
  type LyricLine,
  submitLineCorrection,
} from '@battlerapph/data'
import { useToast } from '#/hooks/useToast'
import { getRecaptchaToken } from '#/services/recaptcha'

export type SubmitLineCorrection = (
  line: LyricLine,
  suggested: string,
) => Promise<LineCorrectionResult>

export function useLineCorrections(battleId: string) {
  const [pendingLineIds, setPendingLineIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  )
  const toast = useToast()
  const showSuccess = useRef(toast.showSuccess)
  showSuccess.current = toast.showSuccess

  const submit = useCallback<SubmitLineCorrection>(
    async (line, suggested) => {
      const recaptchaToken = await getRecaptchaToken('line_correction')
      const result = await submitLineCorrection({
        battleId,
        line,
        suggested,
        recaptchaToken,
      })
      if (result === 'ok' || result === 'duplicate') {
        setPendingLineIds((current) => new Set(current).add(line.id))
      }
      if (result === 'ok') {
        showSuccess.current('Sent for review. An admin will check your correction.')
      }
      return result
    },
    [battleId],
  )

  const isPending = useCallback(
    (lineId: number) => pendingLineIds.has(lineId),
    [pendingLineIds],
  )

  return { submit, isPending }
}
