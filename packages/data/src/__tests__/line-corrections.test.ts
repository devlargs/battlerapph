import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  configureData,
  LINE_CORRECTION_MAX_LENGTH,
  lineCorrectionMessage,
  submitLineCorrection,
  validateLineCorrection,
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

const line = { id: 7, uid: 'u7', text: 'Mali ang linya' }

describe('validateLineCorrection', () => {
  it('needs a changed, non-empty line within the limit', () => {
    expect(validateLineCorrection('Mali', '   ')).toBe('empty')
    expect(validateLineCorrection('Mali', ' Mali ')).toBe('unchanged')
    expect(validateLineCorrection('Mali', 'x'.repeat(LINE_CORRECTION_MAX_LENGTH + 1))).toBe('too_long')
    expect(validateLineCorrection('Mali', 'Tama')).toBe('ok')
  })
})

describe('submitLineCorrection', () => {
  it('sends verse feedback for the battle with the line as JSON', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })

    expect(await submitLineCorrection({ battleId: 'btl_1', line, suggested: '  Tama ang linya ', recaptchaToken: 'tok' })).toBe('ok')

    expect(invoke).toHaveBeenCalledWith('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken: 'tok',
        page: 'verse',
        pageId: 'btl_1',
        content: JSON.stringify({ lineId: 7, lineUid: 'u7', original: 'Mali ang linya', suggested: 'Tama ang linya' }),
      },
    })
  })

  it('sends nothing for an unchanged line', async () => {
    expect(await submitLineCorrection({ battleId: 'btl_1', line, suggested: 'Mali ang linya', recaptchaToken: 'tok' })).toBe('unchanged')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('sends a null uid when the line has none', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })
    await submitLineCorrection({ battleId: 'btl_1', line: { id: 2, text: 'Luma' }, suggested: 'Bago', recaptchaToken: 'tok' })
    expect(JSON.parse(invoke.mock.calls[0][1].body.content).lineUid).toBeNull()
  })

  it.each([
    [401, { error: 'Sign in to send feedback.' }, 'unauthorized'],
    [429, { error: 'Too many messages. Please try again later.' }, 'rate_limited'],
    [409, { error: lineCorrectionMessage('stale') }, 'stale'],
    [409, { error: lineCorrectionMessage('duplicate') }, 'duplicate'],
    [400, { error: 'Change the line before sending it.' }, 'invalid'],
    [400, { error: 'Captcha check failed. Please try again.' }, 'captcha_failed'],
    [500, { error: 'boom' }, 'network_error'],
  ])('maps a %i refusal to %s', async (status, body, expected) => {
    invoke.mockResolvedValue({ data: null, error: refusal(status, body) })
    expect(await submitLineCorrection({ battleId: 'btl_1', line, suggested: 'Tama', recaptchaToken: 'tok' })).toBe(expected)
  })

  it('sends nothing without a captcha token', async () => {
    expect(
      await submitLineCorrection({ battleId: 'btl_1', line, suggested: 'Tama', recaptchaToken: null }),
    ).toBe('captcha_unavailable')
    expect(invoke).not.toHaveBeenCalled()
  })

  it('treats a failed request as a network error', async () => {
    invoke.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await submitLineCorrection({ battleId: 'btl_1', line, suggested: 'Tama', recaptchaToken: 'tok' })).toBe('network_error')
  })
})
