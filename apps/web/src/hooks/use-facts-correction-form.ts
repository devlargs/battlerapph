import { useCallback, useEffect, useState } from 'react'

import {
  type FactsCorrectionFailure,
  type FactsCorrectionPage,
  factsCorrectionMessage,
  OTHER_FACT,
  submitFactsCorrection,
  validateFactsCorrection,
} from '@battlerapph/data'
import { type UnsentFeedback, unsentFeedback, useBackgroundSend } from '#/hooks/use-background-send'
import { useRecaptchaForm } from '#/hooks/use-recaptcha-form'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

type Draft = { fact: string; suggested: string }
type Unsent = UnsentFeedback<Draft, FactsCorrectionFailure>

const messageOf = ({ failure }: Unsent) => factsCorrectionMessage(failure)

export function useFactsCorrectionForm({
  page,
  pageId,
  initialFact,
  onClose,
}: {
  page: FactsCorrectionPage
  pageId: string
  initialFact?: string
  onClose: () => void
}) {
  const formKey = `facts:${page}:${pageId}`
  const [unsent] = useState(() => unsentFeedback<Draft, FactsCorrectionFailure>(formKey))
  const [fact, setFact] = useState(unsent?.draft.fact ?? initialFact ?? OTHER_FACT)
  const [suggested, setSuggested] = useState(unsent?.draft.suggested ?? '')
  const [failure, setFailure] = useState<FactsCorrectionFailure | null>(unsent?.failure ?? null)
  const [isSent, setIsSent] = useState(false)
  const isSignedIn = useAuthStore((state) => state.userId !== null)
  const showSignIn = useAuthPrompt((state) => state.show)
  const isSignInOpen = useAuthPrompt((state) => state.isOpen)

  useRecaptchaForm(isSignedIn)

  useEffect(() => {
    if (isSignInOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isSignInOpen, onClose])

  const check = validateFactsCorrection(suggested)
  const canSubmit = check === 'ok'

  const changeFact = useCallback((value: string) => {
    setFact(value)
    setFailure(null)
  }, [])

  const changeSuggested = useCallback((value: string) => {
    setSuggested(value)
    setFailure(null)
  }, [])

  const isFree = isSent || suggested.trim() === ''

  const takeBack = useCallback(
    ({ draft, failure: reason }: Unsent) => {
      if (!isFree) return false
      setFact(draft.fact)
      setSuggested(draft.suggested)
      setFailure(reason)
      setIsSent(false)
      return true
    },
    [isFree],
  )

  const request = useCallback(
    (draft: Draft, recaptchaToken: string | null) =>
      submitFactsCorrection({ page, pageId, ...draft, recaptchaToken }),
    [page, pageId],
  )

  const send = useBackgroundSend({
    formKey,
    recaptchaAction: `${page}_facts`,
    request,
    messageOf,
    takeBack,
  })

  const submit = useCallback(() => {
    if (!isSignedIn) {
      showSignIn()
      return
    }
    if (check !== 'ok') {
      setFailure(check)
      return
    }
    send({ fact, suggested })
    setFailure(null)
    setSuggested('')
    setIsSent(true)
  }, [check, fact, isSignedIn, send, showSignIn, suggested])

  return {
    fact,
    changeFact,
    suggested,
    changeSuggested,
    isSignedIn,
    isSignInOpen,
    canSubmit,
    isSent,
    sendAnother: () => setIsSent(false),
    hint: check === 'too_long' ? factsCorrectionMessage(check) : null,
    error: failure ? factsCorrectionMessage(failure) : null,
    submit,
  }
}
