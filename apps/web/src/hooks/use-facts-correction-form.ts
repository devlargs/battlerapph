import { useCallback, useEffect, useState } from 'react'

import {
  type FactsCorrectionFailure,
  type FactsCorrectionPage,
  factsCorrectionMessage,
  OTHER_FACT,
  submitFactsCorrection,
  validateFactsCorrection,
} from '@battlerapph/data'
import { useRecaptchaForm } from '#/hooks/use-recaptcha-form'
import { getRecaptchaToken } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const VENUE_FACT = 'Venue'
const PAGES_WITH_VENUE_LIST: FactsCorrectionPage[] = ['event', 'battle']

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
  const [written, setWritten] = useState('')
  const [venue, setVenue] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failure, setFailure] = useState<FactsCorrectionFailure | null>(null)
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

  const picksVenue = fact === VENUE_FACT && PAGES_WITH_VENUE_LIST.includes(page)
  const isWriting = !picksVenue || venue === OTHER_FACT
  const suggested = isWriting ? written : venue
  const check = validateFactsCorrection(suggested)
  const canSubmit = !isSubmitting && check === 'ok'

  const changeFact = useCallback((value: string) => {
    setFact(value)
    setFailure(null)
  }, [])

  const changeSuggested = useCallback((value: string) => {
    setWritten(value)
    setFailure(null)
  }, [])

  const changeVenue = useCallback((value: string) => {
    setVenue(value)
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
      setWritten('')
      setVenue('')
      return
    }
    if (result === 'unauthorized') showSignIn()
    setFailure(result)
  }, [check, fact, isSignedIn, isSubmitting, page, pageId, showSignIn, suggested])

  return {
    fact,
    changeFact,
    picksVenue,
    venue,
    changeVenue,
    isWriting,
    written,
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
