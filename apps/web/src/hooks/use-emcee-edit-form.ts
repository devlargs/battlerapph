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
import { type UnsentFeedback, unsentFeedback, useBackgroundSend } from '#/hooks/use-background-send'
import { useRecaptchaForm } from '#/hooks/use-recaptcha-form'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'
import type { PreparedPicture } from '#/services/suggested-picture'

type Draft = {
  fieldKey: EmceeEditFieldKey
  current: string
  suggested: string
  picture: PreparedPicture | null
}
type Unsent = UnsentFeedback<Draft, EmceeEditFailure>

const messageOf = ({ draft, failure }: Unsent) => emceeEditMessage(failure, draft.fieldKey)

export function useEmceeEditForm({ emcee, onClose }: { emcee: EditableEmcee & { _id: string }; onClose: () => void }) {
  const formKey = `emcee:${emcee._id}`
  const [unsent] = useState(() => unsentFeedback<Draft, EmceeEditFailure>(formKey))
  const [fieldKey, setFieldKey] = useState<EmceeEditFieldKey>(unsent?.draft.fieldKey ?? 'longDescription')
  const [drafts, setDrafts] = useState<Partial<Record<EmceeEditFieldKey, string>>>(
    unsent ? { [unsent.draft.fieldKey]: unsent.draft.suggested } : {},
  )
  const [failure, setFailure] = useState<EmceeEditFailure | null>(unsent?.failure ?? null)
  const [sentField, setSentField] = useState<EmceeEditFieldKey | null>(null)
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

  const pictureDraft = usePictureDraft({
    link: drafts.image ?? '',
    changeLink: changeSuggested,
    initialPicture: unsent?.draft.picture ?? null,
  })
  const picture = isPicture ? pictureDraft.picture : null
  const check = picture ? 'ok' : validateEmceeEdit(fieldKey, current, suggested)
  const isPictureReady = !isPicture || (!pictureDraft.isPreparing && (picture !== null || pictureDraft.linkPreview === 'shown'))
  const canSubmit = check === 'ok' && isPictureReady

  const { clear: clearPicture, restore: restorePicture } = pictureDraft

  const isFree =
    sentField !== null ||
    (!pictureDraft.picture && !pictureDraft.isPreparing && Object.values(drafts).every((draft) => !draft))

  const takeBack = useCallback(
    ({ draft, failure: reason }: Unsent) => {
      if (!isFree) return false
      setFieldKey(draft.fieldKey)
      setDrafts((current) => ({ ...current, [draft.fieldKey]: draft.suggested }))
      if (draft.picture) restorePicture(draft.picture)
      setFailure(reason)
      setSentField(null)
      return true
    },
    [isFree, restorePicture],
  )

  const request = useCallback(
    (draft: Draft, recaptchaToken: string | null) =>
      submitEmceeEdit({
        emceeId: emcee._id,
        field: draft.fieldKey,
        current: draft.current,
        suggested: draft.suggested,
        ...(draft.picture ? { picture: draft.picture.base64 } : {}),
        recaptchaToken,
      }),
    [emcee._id],
  )

  const send = useBackgroundSend({
    formKey,
    recaptchaAction: 'emcee_edit',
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
      if (check !== 'unchanged') setFailure(check)
      return
    }
    if (!canSubmit) return
    send({ fieldKey, current, suggested, picture })
    setFailure(null)
    setSentField(fieldKey)
    if (isPicture) clearPicture()
    setDrafts((current) => {
      const next = { ...current }
      delete next[fieldKey]
      return next
    })
  }, [canSubmit, check, clearPicture, current, fieldKey, isPicture, isSignedIn, picture, send, showSignIn, suggested])

  return {
    field,
    current,
    suggested,
    chooseField,
    changeSuggested,
    pictureDraft,
    isLinkValid: check === 'ok' || check === 'unchanged',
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
