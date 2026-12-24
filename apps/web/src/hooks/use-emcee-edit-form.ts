import { useCallback, useEffect, useState } from 'react'

import {
  type EditableEmcee,
  emceeEditField,
  type EmceeEditFailure,
  type EmceeEditFieldKey,
  emceeEditMessage,
  emceeFieldValue,
  submitEmceeEdit,
  validateEmceeEdit,
} from '@battlerapph/data'
import { usePictureDraft } from '#/hooks/use-picture-draft'
import { getRecaptchaToken, preloadRecaptcha } from '#/services/recaptcha'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

export function useEmceeEditForm({ emcee, onClose }: { emcee: EditableEmcee & { _id: string }; onClose: () => void }) {
  const [fieldKey, setFieldKey] = useState<EmceeEditFieldKey>('longDescription')
  const [drafts, setDrafts] = useState<Partial<Record<EmceeEditFieldKey, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [failure, setFailure] = useState<EmceeEditFailure | null>(null)
  const [sentField, setSentField] = useState<EmceeEditFieldKey | null>(null)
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

  const field = emceeEditField(fieldKey)
  const isPicture = field.kind === 'picture'
  const current = emceeFieldValue(emcee, fieldKey)
  const suggested = drafts[fieldKey] ?? (isPicture ? '' : current)

  const chooseField = useCallback((key: EmceeEditFieldKey) => {
    setFieldKey(key)
    setFailure(null)
  }, [])

  const changeSuggested = useCallback(
    (value: string) => {
      setDrafts((current) => ({ ...current, [fieldKey]: value }))
      setFailure(null)
    },
    [fieldKey],
  )

  const pictureDraft = usePictureDraft({ link: drafts.image ?? '', changeLink: changeSuggested })
  const picture = isPicture ? (pictureDraft.picture?.base64 ?? null) : null
  const check = picture ? 'ok' : validateEmceeEdit(fieldKey, current, suggested)
  const isPictureReady = !isPicture || (!pictureDraft.isPreparing && (picture !== null || pictureDraft.linkPreview === 'shown'))
  const canSubmit = !isSubmitting && check === 'ok' && isPictureReady

  const clearPicture = pictureDraft.clear

  const submit = useCallback(async () => {
    if (!isSignedIn) {
      showSignIn()
      return
    }
    if (check !== 'ok') {
      if (check !== 'unchanged') setFailure(check)
      return
    }
    if (!canSubmit) return
    setIsSubmitting(true)
    setFailure(null)
    const recaptchaToken = await getRecaptchaToken('emcee_edit')
    const result = await submitEmceeEdit({
      emceeId: emcee._id,
      field: fieldKey,
      current,
      suggested,
      ...(picture ? { picture } : {}),
      recaptchaToken,
    })
    setIsSubmitting(false)
    if (result === 'ok') {
      setSentField(fieldKey)
      if (isPicture) clearPicture()
      setDrafts((current) => {
        const next = { ...current }
        delete next[fieldKey]
        return next
      })
      return
    }
    if (result === 'unauthorized') showSignIn()
    setFailure(result)
  }, [canSubmit, check, clearPicture, current, emcee._id, fieldKey, isPicture, isSignedIn, picture, showSignIn, suggested])

  return {
    field,
    current,
    suggested,
    chooseField,
    changeSuggested,
    pictureDraft,
    isLinkValid: check === 'ok' || check === 'unchanged',
    isSubmitting,
    isSignedIn,
    isSignInOpen,
    canSubmit,
    sentField,
    sendAnother: () => setSentField(null),
    hint: check === 'too_long' || check === 'not_a_link' ? emceeEditMessage(check, fieldKey) : null,
    error: failure ? emceeEditMessage(failure, fieldKey) : isPicture ? pictureDraft.problem : null,
    submit,
  }
}
