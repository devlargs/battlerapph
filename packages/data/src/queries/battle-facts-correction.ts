import { client } from '../client'
import { CAPTCHA_FAILED_MESSAGE, readFailure } from './submit-failure'

export const FACTS_CORRECTION_MAX = 1000

export const OTHER_FACT = 'Something else'

export type FactsCorrectionCheck = 'ok' | 'empty' | 'too_long'

export type FactsCorrectionResult =
  | 'ok'
  | Exclude<FactsCorrectionCheck, 'ok'>
  | 'unauthorized'
  | 'rate_limited'
  | 'captcha_failed'
  | 'captcha_unavailable'
  | 'invalid'
  | 'network_error'

export type FactsCorrectionFailure = Exclude<FactsCorrectionResult, 'ok'>

export function validateFactsCorrection(suggested: string): FactsCorrectionCheck {
  const trimmed = suggested.trim()
  if (!trimmed) return 'empty'
  if (trimmed.length > FACTS_CORRECTION_MAX) return 'too_long'
  return 'ok'
}

export function factsCorrectionContent(fact: string, suggested: string): string {
  const name = fact.trim() || OTHER_FACT
  return `${name}: ${suggested.trim()}`
}

export function factsCorrectionMessage(result: FactsCorrectionFailure): string {
  switch (result) {
    case 'empty':
      return 'Say what is wrong and what it should be.'
    case 'too_long':
      return `Keep it under ${FACTS_CORRECTION_MAX.toLocaleString('en-US')} characters.`
    case 'unauthorized':
      return 'Sign in to send a correction.'
    case 'rate_limited':
      return 'Too many messages. Please try again later.'
    case 'captcha_failed':
      return CAPTCHA_FAILED_MESSAGE
    case 'captcha_unavailable':
      return 'Corrections cannot be sent right now. Please try again later.'
    case 'invalid':
      return 'This correction could not be sent. Check it and try again.'
    case 'network_error':
      return 'Could not send your correction. Check your connection and try again.'
  }
}

export type FactsCorrectionPage = 'battle' | 'event' | 'tournament' | 'location' | 'league' | 'emcee'

export type FactsCorrectionInput = {
  page: FactsCorrectionPage
  pageId: string
  fact: string
  suggested: string
  recaptchaToken: string | null
}

export async function submitFactsCorrection({
  page,
  pageId,
  fact,
  suggested,
  recaptchaToken,
}: FactsCorrectionInput): Promise<FactsCorrectionResult> {
  const check = validateFactsCorrection(suggested)
  if (check !== 'ok') return check
  if (!recaptchaToken) return 'captcha_unavailable'
  try {
    const { error } = await (await client()).functions.invoke('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken,
        page,
        pageId,
        field: 'facts',
        content: factsCorrectionContent(fact, suggested),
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
