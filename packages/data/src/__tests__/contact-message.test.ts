import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  CONTACT_MESSAGE_MAX,
  CONTACT_NAME_MAX,
  configureData,
  contactFailureField,
  contactMessageText,
  submitContactMessage,
  validateContactMessage,
} from '../index'

const invoke = vi.fn()

beforeEach(() => {
  invoke.mockReset()
  configureData({ getClient: () => ({ functions: { invoke } }) as never })
})

const refusal = (status: number, body: unknown) => ({
  message: 'Edge Function returned a non-2xx status code',
  context: new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
})

const fields = { firstName: ' Juan ', lastName: 'Dela Cruz', email: ' juan@example.com ', message: ' Hello there ' }
const input = { ...fields, recaptchaToken: 'token' }

describe('validateContactMessage', () => {
  it('accepts a full message', () => {
    expect(validateContactMessage(fields)).toBe('ok')
  })

  it('reports the first problem in form order', () => {
    expect(validateContactMessage({ firstName: ' ', lastName: '', email: '', message: '' })).toBe('first_name_empty')
    expect(validateContactMessage({ ...fields, lastName: ' ' })).toBe('last_name_empty')
    expect(validateContactMessage({ ...fields, email: '' })).toBe('email_empty')
    expect(validateContactMessage({ ...fields, message: '  ' })).toBe('message_empty')
  })

  it('needs an email with a domain', () => {
    expect(validateContactMessage({ ...fields, email: 'juan@example' })).toBe('email_invalid')
    expect(validateContactMessage({ ...fields, email: 'juan example.com' })).toBe('email_invalid')
  })

  it('caps the lengths', () => {
    expect(validateContactMessage({ ...fields, firstName: 'a'.repeat(CONTACT_NAME_MAX + 1) })).toBe('first_name_too_long')
    expect(validateContactMessage({ ...fields, message: 'a'.repeat(CONTACT_MESSAGE_MAX) })).toBe('ok')
    expect(validateContactMessage({ ...fields, message: 'a'.repeat(CONTACT_MESSAGE_MAX + 1) })).toBe('message_too_long')
  })
})

describe('contactFailureField', () => {
  it('maps failures to their field', () => {
    expect(contactFailureField('email_invalid')).toBe('email')
    expect(contactFailureField('last_name_empty')).toBe('lastName')
    expect(contactFailureField('rate_limited')).toBeNull()
  })
})

describe('submitContactMessage', () => {
  it('sends a trimmed contact message', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(await submitContactMessage(input)).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'contact',
        recaptchaToken: 'token',
        firstName: 'Juan',
        lastName: 'Dela Cruz',
        emailAddress: 'juan@example.com',
        concern: 'Hello there',
      },
    })
  })

  it('does not call the service when a field is missing', async () => {
    expect(await submitContactMessage({ ...input, message: '' })).toBe('message_empty')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('needs a captcha token', async () => {
    expect(await submitContactMessage({ ...input, recaptchaToken: null })).toBe('captcha_unavailable')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('maps refusals', async () => {
    invoke.mockResolvedValueOnce({ data: null, error: refusal(429, { error: 'Too many messages. Please try again later.' }) })
    expect(await submitContactMessage(input)).toBe('rate_limited')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Captcha check failed. Please try again.' }) })
    expect(await submitContactMessage(input)).toBe('captcha_failed')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Email address is not valid.' }) })
    expect(await submitContactMessage(input)).toBe('email_invalid')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Something else' }) })
    expect(await submitContactMessage(input)).toBe('invalid')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(500, {}) })
    expect(await submitContactMessage(input)).toBe('network_error')
    invoke.mockRejectedValueOnce(new Error('offline'))
    expect(await submitContactMessage(input)).toBe('network_error')
  })

  it('has a message for every failure', () => {
    expect(contactMessageText('rate_limited')).toBe('Too many messages. Please try again later.')
    expect(contactMessageText('message_too_long')).toContain('5,000')
  })
})
