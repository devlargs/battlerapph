import { useCallback, useEffect, useState } from 'react'

import {
  type MatchupCorrectionFailure,
  matchupCorrectionMessage,
  submitMatchupCorrection,
  validateMatchupCorrection,
} from '@battlerapph/data'
import { getRecaptchaToken, preloadRecaptcha } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

export function useMatchupCorrectionForm({ battleId, onClose }: { battleId: string; onClose: () => void }) {
  const [suggested, setSuggested] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failure, setFailure] = useState<MatchupCorrectionFailure | null>(null)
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

  const check = validateMatchupCorrection(suggested)
  const canSubmit = !isSubmitting && check === 'ok'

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
    const recaptchaToken = await getRecaptchaToken('battle_matchup')
    const result = await submitMatchupCorrection({ battleId, suggested, recaptchaToken })
    setIsSubmitting(false)
    if (result === 'ok') {
      setIsSent(true)
      setSuggested('')
      return
    }
    if (result === 'unauthorized') showSignIn()
    setFailure(result)
  }, [battleId, check, isSignedIn, isSubmitting, showSignIn, suggested])

  return {
    suggested,
    changeSuggested,
    isSubmitting,
    isSignedIn,
    isSignInOpen,
    canSubmit,
    isSent,
    sendAnother: () => setIsSent(false),
    hint: check === 'too_long' ? matchupCorrectionMessage(check) : null,
    error: failure ? matchupCorrectionMessage(failure) : null,
    submit,
  }
}
