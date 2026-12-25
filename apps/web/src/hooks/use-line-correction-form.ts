import { useCallback, useEffect, useRef, useState } from 'react'

import {
  lineCorrectionMessage,
  type LyricLine,
  validateLineCorrection,
} from '@battlerapph/data'
import type { LineCorrectionDraft, SendLineCorrection } from '#/hooks/use-line-corrections'
import { preloadRecaptcha } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

export function useLineCorrectionForm({
  line,
  draft,
  onSend,
  onClose,
}: {
  line: LyricLine
  draft: LineCorrectionDraft | null
  onSend: SendLineCorrection
  onClose: () => void
}) {
  const [suggested, setSuggested] = useState(draft?.suggested ?? line.text)
  const [failure, setFailure] = useState(draft?.failure ?? null)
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
  const canSubmit = check === 'ok'

  const changeSuggested = useCallback((value: string) => {
    setSuggested(value)
    setFailure(null)
  }, [])

  const submit = useCallback(() => {
    if (!isSignedIn) {
      showSignIn()
      return
    }
    if (!canSubmit) return
    onSend(line, suggested)
    onClose()
  }, [canSubmit, isSignedIn, line, onClose, onSend, showSignIn, suggested])

  return {
    textareaRef,
    suggested,
    changeSuggested,
    isSignedIn,
    isSignInOpen,
    canSubmit,
    hint: check === 'too_long' ? lineCorrectionMessage('too_long') : null,
    error: failure ? lineCorrectionMessage(failure) : null,
    submit,
  }
}
