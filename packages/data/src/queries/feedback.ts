import { client } from '../client'
import type { LyricLine } from '../lyrics/types'

export const LINE_CORRECTION_MAX_LENGTH = 1000

export type LineCorrectionResult =
  | 'ok'
  | 'empty'
  | 'unchanged'
  | 'too_long'
  | 'unauthorized'
  | 'rate_limited'
  | 'stale'
  | 'duplicate'
  | 'captcha_failed'
  | 'captcha_unavailable'
  | 'invalid'
  | 'network_error'

export type LineCorrectionFailure = Exclude<LineCorrectionResult, 'ok'>

export type LineCorrectionInput = {
  battleId: string
  line: Pick<LyricLine, 'id' | 'uid' | 'text'>
  suggested: string
  recaptchaToken: string | null
}

const MESSAGES: Record<LineCorrectionFailure, string> = {
  empty: 'Write the corrected line.',
  unchanged: 'Change the line before sending it.',
  too_long: `A corrected line can be at most ${LINE_CORRECTION_MAX_LENGTH} characters.`,
  unauthorized: 'Sign in to send a correction.',
  rate_limited: 'Too many messages. Please try again later.',
  stale: 'This line was updated since you opened it. Reload the page to see the new version.',
  duplicate: 'You already sent a correction for this line. It is waiting for review.',
  captcha_failed: 'Captcha check failed. Please try again.',
  captcha_unavailable: 'Corrections cannot be sent right now. Please try again later.',
  invalid: 'This correction could not be sent. Check the line and try again.',
  network_error: 'Could not send your correction. Check your connection and try again.',
}

export function lineCorrectionMessage(result: LineCorrectionFailure): string {
  return MESSAGES[result]
}

export function validateLineCorrection(
  originalText: string,
  suggested: string,
): 'ok' | 'empty' | 'unchanged' | 'too_long' {
  const trimmed = suggested.trim()
  if (!trimmed) return 'empty'
  if (trimmed.length > LINE_CORRECTION_MAX_LENGTH) return 'too_long'
  if (trimmed === originalText.trim()) return 'unchanged'
  return 'ok'
}

type FunctionFailure = { status: number | null; message: string | null }

async function readFailure(error: unknown): Promise<FunctionFailure> {
  const context = (error as { context?: { status?: unknown; json?: () => Promise<unknown> } } | null)?.context
  if (typeof context?.status !== 'number' || typeof context.json !== 'function') return { status: null, message: null }
  try {
    const body = (await context.json()) as { error?: unknown }
    return { status: context.status, message: typeof body.error === 'string' ? body.error : null }
  } catch {
    return { status: context.status, message: null }
  }
}

function failureResult({ status, message }: FunctionFailure): LineCorrectionFailure {
  if (status === 401) return 'unauthorized'
  if (status === 429) return 'rate_limited'
  if (status === 409) return message === MESSAGES.duplicate ? 'duplicate' : 'stale'
  if (status === 400) return message === MESSAGES.captcha_failed ? 'captcha_failed' : 'invalid'
  return 'network_error'
}

export async function submitLineCorrection({
  battleId,
  line,
  suggested,
  recaptchaToken,
}: LineCorrectionInput): Promise<LineCorrectionResult> {
  const check = validateLineCorrection(line.text, suggested)
  if (check !== 'ok') return check
  if (!recaptchaToken) return 'captcha_unavailable'
  try {
    const { error } = await client().functions.invoke('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken,
        page: 'verse',
        pageId: battleId,
        content: JSON.stringify({
          lineId: line.id,
          lineUid: line.uid ?? null,
          original: line.text,
          suggested: suggested.trim(),
        }),
      },
    })
    if (!error) return 'ok'
    return failureResult(await readFailure(error))
  } catch {
    return 'network_error'
  }
}
