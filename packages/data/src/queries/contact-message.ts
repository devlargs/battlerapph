import { client } from '../client'
import { CAPTCHA_FAILED_MESSAGE, readFailure } from './submit-failure'

export const CONTACT_NAME_MAX = 100
export const CONTACT_EMAIL_MAX = 320
export const CONTACT_MESSAGE_MAX = 5000

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type ContactMessageInput = {
  firstName: string
  lastName: string
  email: string
  message: string
}

export type ContactField = keyof ContactMessageInput

export type ContactCheck =
  | 'ok'
  | 'first_name_empty'
  | 'first_name_too_long'
  | 'last_name_empty'
  | 'last_name_too_long'
  | 'email_empty'
  | 'email_invalid'
  | 'email_too_long'
  | 'message_empty'
  | 'message_too_long'

export type ContactMessageResult =
  | 'ok'
  | Exclude<ContactCheck, 'ok'>
  | 'rate_limited'
  | 'captcha_failed'
  | 'captcha_unavailable'
  | 'invalid'
  | 'network_error'

export type ContactMessageFailure = Exclude<ContactMessageResult, 'ok'>

/** Checks the fields in form order and returns the first problem, mirroring the `submit` function. */
export function validateContactMessage({ firstName, lastName, email, message }: ContactMessageInput): ContactCheck {
  const first = firstName.trim()
  if (!first) return 'first_name_empty'
  if (first.length > CONTACT_NAME_MAX) return 'first_name_too_long'
  const last = lastName.trim()
  if (!last) return 'last_name_empty'
  if (last.length > CONTACT_NAME_MAX) return 'last_name_too_long'
  const address = email.trim()
  if (!address) return 'email_empty'
  if (address.length > CONTACT_EMAIL_MAX) return 'email_too_long'
  if (!EMAIL.test(address)) return 'email_invalid'
  const body = message.trim()
  if (!body) return 'message_empty'
  if (body.length > CONTACT_MESSAGE_MAX) return 'message_too_long'
  return 'ok'
}

/** Which field a failure belongs to, or null when it is about the whole form. */
export function contactFailureField(result: ContactMessageFailure): ContactField | null {
  if (result.startsWith('first_name')) return 'firstName'
  if (result.startsWith('last_name')) return 'lastName'
  if (result.startsWith('email')) return 'email'
  if (result.startsWith('message')) return 'message'
  return null
}

export function contactMessageText(result: ContactMessageFailure): string {
  switch (result) {
    case 'first_name_empty':
      return 'Enter your first name.'
    case 'first_name_too_long':
      return `Keep your first name under ${CONTACT_NAME_MAX} characters.`
    case 'last_name_empty':
      return 'Enter your last name.'
    case 'last_name_too_long':
      return `Keep your last name under ${CONTACT_NAME_MAX} characters.`
    case 'email_empty':
      return 'Enter your email so we can reply.'
    case 'email_invalid':
      return 'That email address is not valid.'
    case 'email_too_long':
      return `Keep your email under ${CONTACT_EMAIL_MAX} characters.`
    case 'message_empty':
      return 'Write your message.'
    case 'message_too_long':
      return `Keep your message under ${CONTACT_MESSAGE_MAX.toLocaleString('en-US')} characters.`
    case 'rate_limited':
      return 'Too many messages. Please try again later.'
    case 'captcha_failed':
      return CAPTCHA_FAILED_MESSAGE
    case 'captcha_unavailable':
      return 'Messages cannot be sent right now. Please try again later.'
    case 'invalid':
      return 'This message could not be sent. Check the fields and try again.'
    case 'network_error':
      return 'Could not send your message. Check your connection and try again.'
  }
}

/** Sends a contact message to the admin inbox through the `submit` function. */
export async function submitContactMessage(
  input: ContactMessageInput & { recaptchaToken: string | null },
): Promise<ContactMessageResult> {
  const check = validateContactMessage(input)
  if (check !== 'ok') return check
  if (!input.recaptchaToken) return 'captcha_unavailable'
  try {
    const { error } = await (await client()).functions.invoke('submit', {
      body: {
        kind: 'contact',
        recaptchaToken: input.recaptchaToken,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        emailAddress: input.email.trim(),
        concern: input.message.trim(),
      },
    })
    if (!error) return 'ok'
    const { status, message } = await readFailure(error)
    if (status === 429) return 'rate_limited'
    if (status === 400) {
      if (message === CAPTCHA_FAILED_MESSAGE) return 'captcha_failed'
      if (message === 'Email address is not valid.') return 'email_invalid'
      return 'invalid'
    }
    return 'network_error'
  } catch {
    return 'network_error'
  }
}
