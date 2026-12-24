import { useCallback, useEffect, useRef, useState } from 'react'

import {
  type LineCorrectionFailure,
  lineCorrectionMessage,
  type LyricLine,
  validateLineCorrection,
} from '@battlerapph/data'
import type { SubmitLineCorrection } from '#/hooks/use-line-corrections'
import { preloadRecaptcha } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

export function useLineCorrectionForm({
  line,
  onSubmit,
  onClose,
}: {
  line: LyricLine
  onSubmit: SubmitLineCorrection
  onClose: () => void
}) {
  const [suggested, setSuggested] = useState(line.text)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failure, setFailure] = useState<LineCorrectionFailure | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const isSignedIn = useAuthStore((state) => state.userId !== null)
  const showSignIn = useAuthPrompt((state) => state.show)
  const isSignInOpen = useAuthPrompt((state) => state.isOpen)

  useEffect(() => {
    textareaRef.current?.focus()
    textareaRef.current?.select()
  }, [])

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

  const check = validateLineCorrection(line.text, suggested)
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
    if (!canSubmit) return
    setIsSubmitting(true)
    setFailure(null)
    const result = await onSubmit(line, suggested)
    setIsSubmitting(false)
    if (result === 'ok') {
      onClose()
      return
    }
    if (result === 'unauthorized') showSignIn()
    setFailure(result)
  }, [canSubmit, isSignedIn, line, onClose, onSubmit, showSignIn, suggested])

  return {
    textareaRef,
    suggested,
    changeSuggested,
    isSubmitting,
    isSignedIn,
    isSignInOpen,
    canSubmit,
    hint: check === 'too_long' ? lineCorrectionMessage('too_long') : null,
    error: failure ? lineCorrectionMessage(failure) : null,
    submit,
  }
}
