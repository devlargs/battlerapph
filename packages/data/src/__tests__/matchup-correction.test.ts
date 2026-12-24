import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  configureData,
  MATCHUP_CORRECTION_MAX,
  matchupCorrectionMessage,
  matchupLineup,
  submitMatchupCorrection,
  validateMatchupCorrection,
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

const input = { battleId: 'btl_1', suggested: '  Loonie was not in this battle  ', recaptchaToken: 'token' }

describe('matchupLineup', () => {
  it('joins two sides with vs', () => {
    expect(matchupLineup([['Abra', 'Loonie'], ['Shehyee', 'Smugglaz']])).toBe('Abra & Loonie vs Shehyee & Smugglaz')
  })

  it('lists everyone when there are not two sides', () => {
    expect(matchupLineup([['Abra'], ['Loonie'], ['Shehyee']])).toBe('Abra, Loonie, Shehyee')
  })

  it('skips empty sides', () => {
    expect(matchupLineup([['Abra'], [], ['Loonie']])).toBe('Abra vs Loonie')
  })
})

describe('validateMatchupCorrection', () => {
  it('needs text', () => {
    expect(validateMatchupCorrection('   ')).toBe('empty')
  })

  it('caps the length', () => {
    expect(validateMatchupCorrection('a'.repeat(MATCHUP_CORRECTION_MAX))).toBe('ok')
    expect(validateMatchupCorrection('a'.repeat(MATCHUP_CORRECTION_MAX + 1))).toBe('too_long')
  })
})

describe('submitMatchupCorrection', () => {
  it('sends battle feedback with the matchup field and trimmed text', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    expect(await submitMatchupCorrection(input)).toBe('ok')
    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'token',
        page: 'battle',
        pageId: 'btl_1',
        field: 'matchup',
        content: 'Loonie was not in this battle',
      },
    })
  })

  it('sends nothing without text or a captcha token', async () => {
    expect(await submitMatchupCorrection({ ...input, suggested: '' })).toBe('empty')
    expect(await submitMatchupCorrection({ ...input, recaptchaToken: null })).toBe('captcha_unavailable')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('maps refusals', async () => {
    invoke.mockResolvedValueOnce({ data: null, error: refusal(401, { error: 'Sign in to send feedback.' }) })
    expect(await submitMatchupCorrection(input)).toBe('unauthorized')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(429, { error: 'Too many messages.' }) })
    expect(await submitMatchupCorrection(input)).toBe('rate_limited')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Captcha check failed. Please try again.' }) })
    expect(await submitMatchupCorrection(input)).toBe('captcha_failed')
    invoke.mockResolvedValueOnce({ data: null, error: refusal(400, { error: 'Bad' }) })
    expect(await submitMatchupCorrection(input)).toBe('invalid')
    invoke.mockRejectedValueOnce(new Error('offline'))
    expect(await submitMatchupCorrection(input)).toBe('network_error')
  })

  it('has a message for every failure', () => {
    expect(matchupCorrectionMessage('too_long')).toBe('Keep it under 1,000 characters.')
  })
})
