import { useCallback, useEffect, useRef } from 'react'

import { useToast } from '#/hooks/useToast'
import { getRecaptchaToken } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'

export type UnsentFeedback<Draft, Failure> = { draft: Draft; failure: Failure | 'network_error' }

const unsentByForm = new Map<string, unknown>()

export function unsentFeedback<Draft, Failure>(formKey: string): UnsentFeedback<Draft, Failure> | null {
  return (unsentByForm.get(formKey) as UnsentFeedback<Draft, Failure> | undefined) ?? null
}

export function useBackgroundSend<Draft, Failure extends string>({
  formKey,
  recaptchaAction,
  request,
  messageOf,
  takeBack,
}: {
  formKey: string
  recaptchaAction: string
  request: (draft: Draft, recaptchaToken: string | null) => Promise<'ok' | Failure | 'network_error'>
  messageOf: (unsent: UnsentFeedback<Draft, Failure>) => string
  takeBack: (unsent: UnsentFeedback<Draft, Failure>) => boolean
}) {
  const toast = useToast()
  const openForm = useRef<typeof takeBack | null>(null)

  useEffect(() => {
    openForm.current = takeBack
    return () => {
      openForm.current = null
    }
  }, [takeBack])

  return useCallback(
    (draft: Draft) => {
      unsentByForm.delete(formKey)

      const settle = async () => {
        const recaptchaToken = await getRecaptchaToken(recaptchaAction)
        const result = await request(draft, recaptchaToken).catch(() => 'network_error' as const)
        if (result === 'ok') return

        const unsent = { draft, failure: result }
        if (!openForm.current?.(unsent)) {
          unsentByForm.set(formKey, unsent)
          toast.showError(messageOf(unsent))
        }
        if (result === 'unauthorized') useAuthPrompt.getState().show()
      }
      void settle()
    },
    [formKey, messageOf, recaptchaAction, request, toast],
  )
}
