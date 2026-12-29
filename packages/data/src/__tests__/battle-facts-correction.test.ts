import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  configureData,
  FACTS_CORRECTION_MAX,
  factsCorrectionContent,
  factsCorrectionMessage,
  OTHER_FACT,
  submitFactsCorrection,
  validateFactsCorrection,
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

const input = { page: 'battle' as const, pageId: 'btl_1', fact: 'Date', suggested: '  It was Jul 07, 2012  ', recaptchaToken: 'token' }

describe('validateFactsCorrection', () => {
  it('needs text', () => {
    expect(validateFactsCorrection('   ')).toBe('empty')
  })

  it('caps the length', () => {
    expect(validateFactsCorrection('a'.repeat(FACTS_CORRECTION_MAX))).toBe('ok')
    expect(validateFactsCorrection('a'.repeat(FACTS_CORRECTION_MAX + 1))).toBe('too_long')
  })
})

describe('factsCorrectionContent', () => {
  it('starts with the fact', () => {
    expect(factsCorrectionContent('Venue', ' It was at Tondo ')).toBe('Venue: It was at Tondo')
  })

  it('falls back to something else without a fact', () => {
    expect(factsCorrectionContent(' ', 'x')).toBe(`${OTHER_FACT}: x`)
  })
})

describe('submitFactsCorrection', () => {
  it('sends battle feedback with the facts field', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(await submitFactsCorrection(input)).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'battle',
        pageId: 'btl_1',
        field: 'facts',
        content: 'Date: It was Jul 07, 2012',
      },
    })
  })

  it('sends nothing without text or a captcha token', async () => {
    expect(await submitFactsCorrection({ ...input, suggested: '' })).toBe('empty')
    expect(await submitFactsCorrection({ ...input, recaptchaToken: null })).toBe('captcha_unavailable')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('maps refusals', async () => {
    invoke.mockResolvedValueOnce({ data: null, error: refusal(401, { error: 'Sign in to send feedback.' }) })
    expect(await submitFactsCorrection(input)).toBe('unauthorized')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(429, { error: 'Too many messages.' }) })
    expect(await submitFactsCorrection(input)).toBe('rate_limited')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Captcha check failed. Please try again.' }) })
    expect(await submitFactsCorrection(input)).toBe('captcha_failed')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Bad' }) })
    expect(await submitFactsCorrection(input)).toBe('invalid')
    invoke.mockRejectedValueOnce(new Error('offline'))
    expect(await submitFactsCorrection(input)).toBe('network_error')
  })

  it('has a message for every failure', () => {
    expect(factsCorrectionMessage('too_long')).toBe('Keep it under 1,000 characters.')
  })
})

describe('submitFactsCorrection for a battle history', () => {
  it('sends emcee feedback with the facts field', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(
      await submitFactsCorrection({ ...input, page: 'emcee', pageId: 'emc_1', fact: 'A missing battle', suggested: 'vs Sinio' }),
    ).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'emcee',
        pageId: 'emc_1',
        field: 'facts',
        content: 'A missing battle: vs Sinio',
      },
    })
  })
})

describe('submitFactsCorrection for a venue', () => {
  it('sends location feedback with the facts field', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(
      await submitFactsCorrection({ ...input, page: 'location', pageId: 'loc_1', fact: 'Address', suggested: '12 Rizal St' }),
    ).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'location',
        pageId: 'loc_1',
        field: 'facts',
        content: 'Address: 12 Rizal St',
      },
    })
  })
})

describe('submitFactsCorrection for a league', () => {
  it('sends league feedback with the facts field', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(
      await submitFactsCorrection({ ...input, page: 'league', pageId: 'leg_1', fact: 'Founders', suggested: 'Anygma' }),
    ).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'league',
        pageId: 'leg_1',
        field: 'facts',
        content: 'Founders: Anygma',
      },
    })
  })
})

describe('submitFactsCorrection for a tournament', () => {
  it('sends tournament feedback with the facts field', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(
      await submitFactsCorrection({ ...input, page: 'tournament', pageId: 'trn_1', fact: 'Champion', suggested: 'Batas' }),
    ).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'tournament',
        pageId: 'trn_1',
        field: 'facts',
        content: 'Champion: Batas',
      },
    })
  })
})

describe('submitFactsCorrection for an event', () => {
  it('sends event feedback with the facts field', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(
      await submitFactsCorrection({ ...input, page: 'event', pageId: 'evt_1', fact: 'Venue', suggested: 'Tondo' }),
    ).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'event',
        pageId: 'evt_1',
        field: 'facts',
        content: 'Venue: Tondo',
      },
    })
  })
})
