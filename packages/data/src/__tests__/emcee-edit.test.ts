import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  configureData,
  EMCEE_EDIT_FIELDS,
  emceeEditMessage,
  emceeFieldValue,
  submitEmceeEdit,
  suggestedPictureUrl,
  validateEmceeEdit,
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

const input = {
  emceeId: 'emc_1',
  field: 'longDescription' as const,
  current: 'Old bio',
  suggested: '  New bio  ',
  recaptchaToken: 'token',
}

describe('EMCEE_EDIT_FIELDS', () => {
  it('offers every field but hometown and location', () => {
    expect(EMCEE_EDIT_FIELDS.map((field) => field.key)).toEqual([
      'image', 'alias', 'firstName', 'lastName', 'shortDescription', 'longDescription',
      'facebook', 'instagram', 'twitter', 'youtube', 'spotify',
    ])
  })
})

describe('validateEmceeEdit', () => {
  it('needs a changed value within the field limit', () => {
    expect(validateEmceeEdit('alias', 'Loonie', '  ')).toBe('empty')
    expect(validateEmceeEdit('alias', 'Loonie', ' Loonie ')).toBe('unchanged')
    expect(validateEmceeEdit('alias', 'Loonie', 'x'.repeat(101))).toBe('too_long')
    expect(validateEmceeEdit('longDescription', '', 'x'.repeat(10000))).toBe('ok')
  })

  it('needs a web address for social links', () => {
    expect(validateEmceeEdit('instagram', '', 'instagram dot com slash emcee')).toBe('not_a_link')
    expect(validateEmceeEdit('instagram', '', 'instagram.com/emcee')).toBe('not_a_link')
    expect(validateEmceeEdit('instagram', '', 'https://instagram.com/emcee')).toBe('ok')
  })

  it('needs a secure web address for a picture link', () => {
    expect(validateEmceeEdit('image', '', 'http://example.com/a.jpg')).toBe('not_a_link')
    expect(validateEmceeEdit('image', '', 'example.com/a.jpg')).toBe('not_a_link')
    expect(validateEmceeEdit('image', '', 'https://example.com/a.jpg')).toBe('ok')
    expect(validateEmceeEdit('image', 'https://example.com/a.jpg', 'https://example.com/a.jpg')).toBe('unchanged')
  })

  it('has a message for each failure', () => {
    expect(emceeEditMessage('too_long', 'alias')).toBe('Alias can be at most 100 characters.')
    expect(emceeEditMessage('empty', 'longDescription')).toBe('Write the new bio.')
  })
})

describe('emceeFieldValue', () => {
  it('reads the picture the profile shows', () => {
    expect(emceeFieldValue({ alias: 'Loonie', image: null, imageSource: 'https://x.co/a.jpg' }, 'image')).toBe('https://x.co/a.jpg')
    expect(emceeFieldValue({ alias: 'Loonie' }, 'image')).toBe('')
  })
})

describe('suggestedPictureUrl', () => {
  it('keeps a link and signs a stored picture', async () => {
    const createSignedUrl = vi.fn().mockResolvedValue({ data: { signedUrl: 'https://signed' }, error: null })
    const from = vi.fn(() => ({ createSignedUrl }))
    configureData({ getClient: () => ({ storage: { from } }) as never })
    expect(await suggestedPictureUrl('https://example.com/a.jpg')).toBe('https://example.com/a.jpg')
    expect(from).not.toHaveBeenCalled()
    expect(await suggestedPictureUrl('emcee/a.webp')).toBe('https://signed')
    expect(from).toHaveBeenCalledWith('suggestions')
    expect(createSignedUrl).toHaveBeenCalledWith('emcee/a.webp', 3600)
  })
})

describe('submitEmceeEdit', () => {
  it('sends a picture instead of text for the avatar only', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(await submitEmceeEdit({ ...input, field: 'image', suggested: '', picture: 'YmFzZTY0' })).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'emcee',
        pageId: 'emc_1',
        field: 'image',
        picture: 'YmFzZTY0',
      },
    })
    expect(await submitEmceeEdit({ ...input, suggested: '', picture: 'YmFzZTY0' })).toBe('empty')
  })

  it('sends emcee feedback for the field with the trimmed suggestion', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(await submitEmceeEdit(input)).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'emcee',
        pageId: 'emc_1',
        field: 'longDescription',
        content: 'New bio',
      },
    })
  })

  it('sends nothing when the check fails or there is no token', async () => {
    expect(await submitEmceeEdit({ ...input, suggested: 'Old bio' })).toBe('unchanged')
    expect(await submitEmceeEdit({ ...input, recaptchaToken: null })).toBe('captcha_unavailable')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('maps refusals', async () => {
    invoke.mockResolvedValueOnce({ error: refusal(401, { error: 'Sign in to send feedback.' }) })
    expect(await submitEmceeEdit(input)).toBe('unauthorized')
    invoke.mockResolvedValueOnce({ error: refusal(429, { error: 'Too many messages.' }) })
    expect(await submitEmceeEdit(input)).toBe('rate_limited')
    invoke.mockResolvedValueOnce({ error: refusal(400, { error: 'Captcha check failed. Please try again.' }) })
    expect(await submitEmceeEdit(input)).toBe('captcha_failed')
    invoke.mockResolvedValueOnce({ error: refusal(400, { error: 'Pick which detail this feedback is about.' }) })
    expect(await submitEmceeEdit(input)).toBe('invalid')
    invoke.mockRejectedValueOnce(new Error('offline'))
    expect(await submitEmceeEdit(input)).toBe('network_error')
  })
})
