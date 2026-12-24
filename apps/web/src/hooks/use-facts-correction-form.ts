import { useCallback, useEffect, useState } from 'react'

import {
  type FactsCorrectionFailure,
  type FactsCorrectionPage,
  factsCorrectionMessage,
  OTHER_FACT,
  submitFactsCorrection,
  validateFactsCorrection,
} from '@battlerapph/data'
import { getRecaptchaToken, preloadRecaptcha } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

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
  const [fact, setFact] = useState(initialFact ?? OTHER_FACT)
  const [suggested, setSuggested] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failure, setFailure] = useState<FactsCorrectionFailure | null>(null)
  const [isSent, setIsSent] = useState(false)
  const isSignedIn = useAuthStore((state) => state.userId !== null)
  const showSignIn = useAuthPrompt((state) => state.show)
  const isSignInOpen = useAuthPrompt((state) => state.isOpen)

  useEffect(() => {
    if (isSignedIn) preloadRecaptcha()
  }, [isSignedIn])

  useEffect(() => {
    if (isSignInOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isSignInOpen, onClose])

  const check = validateFactsCorrection(suggested)
  const canSubmit = !isSubmitting && check === 'ok'

  const changeFact = useCallback((value: string) => {
    setFact(value)
    setFailure(null)
  }, [])

  const changeSuggested = useCallback((value: string) => {
    setSuggested(value)
    setFailure(null)
  }, [])

  const submit = useCallback(async () => {
    if (!isSignedIn) {
      showSignIn()
      return
    }
    if (check !== 'ok') {
      setFailure(check)
      return
    }
    if (isSubmitting) return
    setIsSubmitting(true)
    setFailure(null)
    const recaptchaToken = await getRecaptchaToken(`${page}_facts`)
    const result = await submitFactsCorrection({ page, pageId, fact, suggested, recaptchaToken })
    setIsSubmitting(false)
    if (result === 'ok') {
      setIsSent(true)
      setSuggested('')
      return
    }
    if (result === 'unauthorized') showSignIn()
    setFailure(result)
  }, [check, fact, isSignedIn, isSubmitting, page, pageId, showSignIn, suggested])

  return {
    fact,
    changeFact,
    suggested,
    changeSuggested,
    isSubmitting,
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
