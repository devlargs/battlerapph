import { useCallback, useEffect, useState } from 'react'

import {
  type MatchupCorrectionFailure,
  matchupCorrectionMessage,
  submitMatchupCorrection,
  validateMatchupCorrection,
} from '@battlerapph/data'
import { type UnsentFeedback, unsentFeedback, useBackgroundSend } from '#/hooks/use-background-send'
import { useRecaptchaForm } from '#/hooks/use-recaptcha-form'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

type Unsent = UnsentFeedback<string, MatchupCorrectionFailure>

const messageOf = ({ failure }: Unsent) => matchupCorrectionMessage(failure)

export function useMatchupCorrectionForm({ battleId, onClose }: { battleId: string; onClose: () => void }) {
  const formKey = `matchup:${battleId}`
  const [unsent] = useState(() => unsentFeedback<string, MatchupCorrectionFailure>(formKey))
  const [suggested, setSuggested] = useState(unsent?.draft ?? '')
  const [failure, setFailure] = useState<MatchupCorrectionFailure | null>(unsent?.failure ?? null)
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

  const check = validateMatchupCorrection(suggested)
  const canSubmit = check === 'ok'

  const changeSuggested = useCallback((value: string) => {
    setSuggested(value)
    setFailure(null)
  }, [])

  const isFree = isSent || suggested.trim() === ''

  const takeBack = useCallback(
    ({ draft, failure: reason }: Unsent) => {
      if (!isFree) return false
      setSuggested(draft)
      setFailure(reason)
      setIsSent(false)
      return true
    },
    [isFree],
  )

  const request = useCallback(
    (draft: string, recaptchaToken: string | null) =>
      submitMatchupCorrection({ battleId, suggested: draft, recaptchaToken }),
    [battleId],
  )

  const send = useBackgroundSend({
    formKey,
    recaptchaAction: 'battle_matchup',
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
    send(suggested)
    setFailure(null)
    setSuggested('')
    setIsSent(true)
  }, [check, isSignedIn, send, showSignIn, suggested])

  return {
    suggested,
    changeSuggested,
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
