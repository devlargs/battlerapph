import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'

import {
  lineCorrectionMessage,
  type LyricLine,
  validateLineCorrection,
} from '@battlerapph/data'
import type { LineCorrections } from '#/hooks/use-line-corrections'
import { useRecaptchaForm } from '#/hooks/use-recaptcha-form'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

export function useLineCorrectionForm({
  line,
  corrections,
  onClose,
}: {
  line: LyricLine
  corrections: LineCorrections
  onClose: () => void
}) {
  const { send, withdraw, correctionOf, draftFor, unsentFor, keepUnsent } = corrections
  const correction = correctionOf(line.id)
  const isPending = correction?.status === 'pending'
  const waitingText = isPending ? correction.suggested : null
  const [suggested, setSuggested] = useState(
    () => unsentFor(line.id) ?? draftFor(line.id)?.suggested ?? waitingText ?? line.text,
  )
  const [failure, setFailure] = useState(() => draftFor(line.id)?.failure ?? null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const isSignedIn = useAuthStore((state) => state.userId !== null)
  const showSignIn = useAuthPrompt((state) => state.show)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.focus({ preventScroll: true })
    textarea.form?.scrollIntoView({ block: 'nearest' })
    textarea.setSelectionRange(textarea.value.length, textarea.value.length)
  }, [])

  useRecaptchaForm(isSignedIn)

  const check = validateLineCorrection(line.text, suggested)
  const canSubmit = check === 'ok' && suggested.trim() !== waitingText

  const changeSuggested = useCallback(
    (value: string) => {
      setSuggested(value)
      setFailure(null)
      keepUnsent(line.id, value)
    },
    [keepUnsent, line.id],
  )

  const cancel = useCallback(() => {
    keepUnsent(line.id, null)
    onClose()
  }, [keepUnsent, line.id, onClose])

  const submit = useCallback(() => {
    if (!isSignedIn) {
      showSignIn()
      return
    }
    if (!canSubmit) return
    send(line, suggested)
    onClose()
  }, [canSubmit, isSignedIn, line, onClose, send, showSignIn, suggested])

  const withdrawPending = useCallback(() => {
    withdraw(line)
    onClose()
  }, [line, onClose, withdraw])

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLFormElement>) => {
      if (event.nativeEvent.isComposing) return
      if (event.key === 'Escape') {
        event.preventDefault()
        cancel()
        return
      }
      if (event.key === 'Enter' && event.target === textareaRef.current) {
        event.preventDefault()
        submit()
      }
    },
    [cancel, submit],
  )

  return {
    textareaRef,
    suggested,
    changeSuggested,
    isSignedIn,
    isPending,
    canSubmit,
    message: failure
      ? lineCorrectionMessage(failure)
      : check === 'too_long'
        ? lineCorrectionMessage('too_long')
        : null,
    cancel,
    submit,
    withdraw: withdrawPending,
    onKeyDown,
  }
}
