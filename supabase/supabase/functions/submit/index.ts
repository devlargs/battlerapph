// Contact messages and page feedback from the website. Both tables have no
// client insert policy: this function validates the body, applies the rate
// limits, checks reCAPTCHA, records the caller's IP, and inserts with the
// service role. Feedback also needs a signed-in user.

import {
  callerId,
  clientIp,
  json,
  optionalString,
  readBody,
  RequestError,
  requireString,
  serve,
  serviceClient,
} from '../_shared/http.ts'
import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2'

const FEEDBACK_PAGES = ['emcee', 'battle', 'verse', 'league', 'location'] as const
type FeedbackPage = (typeof FEEDBACK_PAGES)[number]

const FIELDS_BY_PAGE: Partial<Record<FeedbackPage, string[]>> = {
  emcee: [
    'alias', 'firstName', 'lastName', 'shortDescription', 'location', 'longDescription', 'hometown',
    'facebook', 'instagram', 'twitter', 'youtube', 'spotify',
  ],
  league: ['about'],
  location: ['phone', 'address', 'email'],
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function verifyRecaptcha(token: string, ip: string): Promise<boolean> {
  if (Deno.env.get('SKIP_RECAPTCHA') === 'true') return true
  const secret = Deno.env.get('RECAPTCHA_SECRET_KEY')
  if (!secret) {
    console.error('RECAPTCHA_SECRET_KEY is not set')
    return false
  }
  const params = new URLSearchParams({ secret, response: token })
  if (ip) params.set('remoteip', ip)
  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  })
  if (!response.ok) return false
  const result = await response.json()
  return result.success === true && (typeof result.score !== 'number' || result.score >= 0.3)
}

const TOO_MANY = 'Too many messages. Please try again later.'

// Rate limits run before reCAPTCHA so a flood of requests never costs a
// siteverify call (issue #16). The insert trigger enforces the same limits.
async function enforceLimit(service: SupabaseClient, kind: string, ip: string, userId: string | null) {
  const { data, error } = await service.rpc('submission_limit', { p_kind: kind, p_ip: ip, p_user: userId })
  if (error) throw error
  if (data) {
    console.warn(`submit: ${data} (ip ${ip || 'unknown'}, user ${userId ?? 'none'}), skipped reCAPTCHA`)
    throw new RequestError(TOO_MANY, 429)
  }
}

async function insert(service: SupabaseClient, table: 'contacts' | 'feedbacks', row: Record<string, unknown>) {
  const { error } = await service.from(table).insert(row)
  if (error?.code === '54000') throw new RequestError(TOO_MANY, 429)
  if (error) throw error
}

async function requireCaptcha(body: Record<string, unknown>, ip: string) {
  const token = requireString(body, 'recaptchaToken', 4000)
  if (!(await verifyRecaptcha(token, ip))) throw new RequestError('Captcha check failed. Please try again.')
}

serve(async (request) => {
  const body = await readBody(request)
  const kind = requireString(body, 'kind', 20)
  const ip = clientIp(request)
  const service = serviceClient()

  if (kind === 'contact') {
    const email = requireString(body, 'emailAddress', 320).toLowerCase()
    if (!EMAIL.test(email)) throw new RequestError('Email address is not valid.')
    const row = {
      first_name: requireString(body, 'firstName', 100),
      last_name: requireString(body, 'lastName', 100),
      email,
      concern: requireString(body, 'concern', 5000),
      ip_address: ip || null,
    }
    requireString(body, 'recaptchaToken', 4000)
    await enforceLimit(service, 'contact', ip, null)
    await requireCaptcha(body, ip)
    await insert(service, 'contacts', { ...row, created_by: await callerId(request, service) })
    return json({ success: true })
  }

  if (kind === 'feedback') {
    const page = requireString(body, 'page', 20) as FeedbackPage
    if (!FEEDBACK_PAGES.includes(page)) throw new RequestError(`\`page\` must be one of ${FEEDBACK_PAGES.join(', ')}.`)
    const field = optionalString(body, 'field', 40)
    const allowed = FIELDS_BY_PAGE[page]
    if (allowed && !field) throw new RequestError('Pick which detail this feedback is about.')
    if (field && (!allowed || !allowed.includes(field))) throw new RequestError(`\`${field}\` is not a field of a ${page} page.`)
    const row = {
      page,
      page_id: requireString(body, 'pageId', 200),
      content: requireString(body, 'content', 10000),
      field,
      ip_address: ip,
    }
    requireString(body, 'recaptchaToken', 4000)
    const userId = await callerId(request, service)
    if (!userId) throw new RequestError('Sign in to send feedback.', 401)
    await enforceLimit(service, 'feedback', ip, userId)
    await requireCaptcha(body, ip)
    await insert(service, 'feedbacks', { ...row, created_by: userId })
    return json({ success: true })
  }

  throw new RequestError('`kind` must be contact or feedback.')
})
