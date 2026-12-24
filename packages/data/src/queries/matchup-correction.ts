import { client } from '../client'
import { CAPTCHA_FAILED_MESSAGE, readFailure } from './submit-failure'

export const MATCHUP_CORRECTION_MAX = 1000

export type MatchupCorrectionCheck = 'ok' | 'empty' | 'too_long'

export type MatchupCorrectionResult =
  | 'ok'
  | Exclude<MatchupCorrectionCheck, 'ok'>
  | 'unauthorized'
  | 'rate_limited'
  | 'captcha_failed'
  | 'captcha_unavailable'
  | 'invalid'
  | 'network_error'

export type MatchupCorrectionFailure = Exclude<MatchupCorrectionResult, 'ok'>

export function matchupLineup(sides: readonly (readonly string[])[]): string {
  const named = sides.map((side) => side.filter(Boolean)).filter((side) => side.length > 0)
  if (named.length === 2) return named.map((side) => side.join(' & ')).join(' vs ')
  return named.flat().join(', ')
}

export function validateMatchupCorrection(suggested: string): MatchupCorrectionCheck {
  const trimmed = suggested.trim()
  if (!trimmed) return 'empty'
  if (trimmed.length > MATCHUP_CORRECTION_MAX) return 'too_long'
  return 'ok'
}

export function matchupCorrectionMessage(result: MatchupCorrectionFailure): string {
  switch (result) {
    case 'empty':
      return 'Say what is wrong with the lineup.'
    case 'too_long':
      return `Keep it under ${MATCHUP_CORRECTION_MAX.toLocaleString('en-US')} characters.`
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

export type MatchupCorrectionInput = {
  battleId: string
  suggested: string
  recaptchaToken: string | null
}

export async function submitMatchupCorrection({
  battleId,
  suggested,
  recaptchaToken,
}: MatchupCorrectionInput): Promise<MatchupCorrectionResult> {
  const check = validateMatchupCorrection(suggested)
  if (check !== 'ok') return check
  if (!recaptchaToken) return 'captcha_unavailable'
  try {
    const { error } = await (await client()).functions.invoke('submit', {
      body: {
        kind: 'feedback',
        recaptchaToken,
        page: 'battle',
        pageId: battleId,
        field: 'matchup',
        content: suggested.trim(),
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
