import { client } from '../client'
import type { EmceeDetail } from '../types/emcee'
import { resolveEmceeImage } from './emcees'
import { CAPTCHA_FAILED_MESSAGE, readFailure } from './submit-failure'

export type EmceeEditFieldKey =
  | 'image'
  | 'alias'
  | 'firstName'
  | 'lastName'
  | 'shortDescription'
  | 'longDescription'
  | 'facebook'
  | 'instagram'
  | 'twitter'
  | 'youtube'
  | 'spotify'

export type EmceeEditFieldKind = 'text' | 'multiline' | 'url' | 'picture'

export type EmceeEditField = {
  key: EmceeEditFieldKey
  label: string
  kind: EmceeEditFieldKind
  maxLength: number
}

export const EMCEE_EDIT_FIELDS: readonly EmceeEditField[] = [
  { key: 'image', label: 'Avatar', kind: 'picture', maxLength: 2000 },
  { key: 'alias', label: 'Alias', kind: 'text', maxLength: 100 },
  { key: 'firstName', label: 'First name', kind: 'text', maxLength: 100 },
  { key: 'lastName', label: 'Last name', kind: 'text', maxLength: 100 },
  { key: 'shortDescription', label: 'Short description', kind: 'multiline', maxLength: 1000 },
  { key: 'longDescription', label: 'Bio', kind: 'multiline', maxLength: 10000 },
  { key: 'facebook', label: 'Facebook', kind: 'url', maxLength: 500 },
  { key: 'instagram', label: 'Instagram', kind: 'url', maxLength: 500 },
  { key: 'twitter', label: 'Twitter', kind: 'url', maxLength: 500 },
  { key: 'youtube', label: 'YouTube', kind: 'url', maxLength: 500 },
  { key: 'spotify', label: 'Spotify', kind: 'url', maxLength: 500 },
]

export function emceeEditField(key: EmceeEditFieldKey): EmceeEditField {
  return EMCEE_EDIT_FIELDS.find((field) => field.key === key) ?? EMCEE_EDIT_FIELDS[0]
}

export type EditableEmcee = Pick<EmceeDetail, EmceeEditFieldKey | 'imageSource'>

export function emceeFieldValue(emcee: EditableEmcee, key: EmceeEditFieldKey): string {
  if (key === 'image') return resolveEmceeImage(emcee) ?? ''
  return emcee[key] ?? ''
}

export type EmceeEditCheck = 'ok' | 'empty' | 'unchanged' | 'too_long' | 'not_a_link'

export type EmceeEditResult =
  | 'ok'
  | Exclude<EmceeEditCheck, 'ok'>
  | 'unauthorized'
  | 'rate_limited'
  | 'captcha_failed'
  | 'captcha_unavailable'
  | 'invalid'
  | 'network_error'

export type EmceeEditFailure = Exclude<EmceeEditResult, 'ok'>

const SECURE_ADDRESS = /^https:\/\//i
const WEB_ADDRESS = /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]+$/i

export function validateEmceeEdit(
  key: EmceeEditFieldKey,
  current: string,
  suggested: string,
): EmceeEditCheck {
  const field = emceeEditField(key)
  const trimmed = suggested.trim()
  if (!trimmed) return 'empty'
  if (trimmed.length > field.maxLength) return 'too_long'
  if (trimmed === current.trim()) return 'unchanged'
  if (field.kind === 'url' && !WEB_ADDRESS.test(trimmed)) return 'not_a_link'
  if (field.kind === 'picture' && !(SECURE_ADDRESS.test(trimmed) && WEB_ADDRESS.test(trimmed))) return 'not_a_link'
  return 'ok'
}

export function emceeEditMessage(result: EmceeEditFailure, key: EmceeEditFieldKey): string {
  const field = emceeEditField(key)
  const isPicture = field.kind === 'picture'
  switch (result) {
    case 'empty':
      if (isPicture) return 'Add a picture first.'
      return `Write the new ${field.label.toLowerCase()}.`
    case 'unchanged':
      return 'Change it before sending.'
    case 'too_long':
      if (isPicture) return 'That link is too long. Copy the picture itself and paste it instead.'
      return `${field.label} can be at most ${field.maxLength} characters.`
    case 'not_a_link':
      if (isPicture) return 'Paste a link to a picture, starting with https://'
      return 'Paste the full web address, starting with https://'
    case 'unauthorized':
      return 'Sign in to send a suggestion.'
    case 'rate_limited':
      return 'Too many messages. Please try again later.'
    case 'captcha_failed':
      return CAPTCHA_FAILED_MESSAGE
    case 'captcha_unavailable':
      return 'Suggestions cannot be sent right now. Please try again later.'
    case 'invalid':
      return 'This suggestion could not be sent. Check it and try again.'
    case 'network_error':
      return 'Could not send your suggestion. Check your connection and try again.'
  }
}

export type EmceeEditInput = {
  emceeId: string
  field: EmceeEditFieldKey
  current: string
  suggested: string
  picture?: string | null
  recaptchaToken: string | null
}

export async function submitEmceeEdit({
  emceeId,
  field,
  current,
  suggested,
  picture = null,
  recaptchaToken,
}: EmceeEditInput): Promise<EmceeEditResult> {
  const sendsPicture = field === 'image' && Boolean(picture)
  const check = sendsPicture ? 'ok' : validateEmceeEdit(field, current, suggested)
  if (check !== 'ok') return check
  if (!recaptchaToken) return 'captcha_unavailable'
  try {
    const { error } = await (await client()).functions.invoke('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken,
        page: 'emcee',
        pageId: emceeId,
        field,
        ...(sendsPicture ? { picture } : { content: suggested.trim() }),
      },
    })
    if (!error) return 'ok'
    const { status, message } = await readFailure(error)
    if (status === 401) return 'unauthorized'
    if (status === 429) return 'rate_limited'
    if (status === 400) return message === CAPTCHA_FAILED_MESSAGE ? 'captcha_failed' : 'invalid'
    return 'network_error'
  } catch {
    return 'network_error'
  }
}
