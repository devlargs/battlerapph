// Contact messages and page feedback from the website. Both tables have no
// client insert policy: this function validates the body, applies the rate
// limits, checks reCAPTCHA, records the caller's IP, and inserts with the
// service role. Feedback also needs a signed-in user. Verse feedback is a
// lyric line correction, checked against the stored line before reCAPTCHA.
// Emcee `image` feedback carries a picture (kept in the private `suggestions`
// bucket, its path stored as the content) or a https link.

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
import {
  ALREADY_PENDING,
  LINE_CHANGED,
  type LineCorrection,
  lineStillMatches,
  parseLineCorrection,
  sameLine,
} from './line-correction.ts'
import { isPictureLink, MAX_PICTURE_BASE64, parsePicture, type SuggestedPicture } from './picture.ts'

const FEEDBACK_PAGES = ['emcee', 'battle', 'verse', 'league', 'location', 'event', 'tournament'] as const
type FeedbackPage = (typeof FEEDBACK_PAGES)[number]

const FIELDS_BY_PAGE: Partial<Record<FeedbackPage, string[]>> = {
  emcee: [
    'alias', 'firstName', 'lastName', 'shortDescription', 'location', 'longDescription', 'hometown',
    'facebook', 'instagram', 'twitter', 'youtube', 'spotify', 'image', 'facts',
  ],
  league: ['about', 'facts'],
  location: ['phone', 'address', 'email', 'facts'],
  event: ['facts'],
  tournament: ['facts'],
}

const OPTIONAL_FIELDS_BY_PAGE: Partial<Record<FeedbackPage, string[]>> = {
  battle: ['matchup', 'facts'],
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
async function enforceLimit(service: SupabaseClient, kind: string, ip: string, userId: string | null, hasPicture = false) {
  const { data, error } = await service.rpc('submission_limit', {
    p_kind: kind,
    p_ip: ip,
    p_user: userId,
    p_picture: hasPicture,
  })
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

async function checkLineCorrection(service: SupabaseClient, battleId: string, userId: string, correction: LineCorrection) {
  const { data: battle, error } = await service.from('battles').select('verses').eq('id', battleId).maybeSingle()
  if (error) throw error
  if (!battle || !lineStillMatches(battle.verses, correction)) throw new RequestError(LINE_CHANGED, 409)
  const { data: pending, error: pendingError } = await service
    .from('feedbacks')
    .select('content')
    .eq('created_by', userId)
    .eq('page', 'verse')
    .eq('page_id', battleId)
    .eq('status', 'pending')
    .limit(200)
  if (pendingError) throw pendingError
  if ((pending ?? []).some((row) => sameLine(row.content, correction))) throw new RequestError(ALREADY_PENDING, 409)
}

const SUGGESTIONS_BUCKET = 'suggestions'

function readPicture(body: Record<string, unknown>, page: FeedbackPage, field: string | null): SuggestedPicture | null {
  if (body.picture === undefined || body.picture === null) return null
  if (page !== 'emcee' || field !== 'image') throw new RequestError('Only an avatar suggestion can carry a picture.')
  const picture = parsePicture(requireString(body, 'picture', MAX_PICTURE_BASE64))
  if (typeof picture === 'string') throw new RequestError(picture)
  return picture
}

async function insertWithPicture(service: SupabaseClient, picture: SuggestedPicture, row: Record<string, unknown>) {
  const path = `emcee/${crypto.randomUUID()}.${picture.extension}`
  const bucket = service.storage.from(SUGGESTIONS_BUCKET)
  const { error } = await bucket.upload(path, picture.bytes, { contentType: picture.type })
  if (error) throw error
  try {
    await insert(service, 'feedbacks', { ...row, content: path })
  } catch (error) {
    await bucket.remove([path])
    throw error
  }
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
    const required = FIELDS_BY_PAGE[page]
    const allowed = required ?? OPTIONAL_FIELDS_BY_PAGE[page]
    if (required && !field) throw new RequestError('Pick which detail this feedback is about.')
    if (field && (!allowed || !allowed.includes(field))) throw new RequestError(`\`${field}\` is not a field of a ${page} page.`)
    const pageId = requireString(body, 'pageId', 200)
    const picture = readPicture(body, page, field)
    let content = picture ? '' : requireString(body, 'content', 10000)
    if (page === 'emcee' && field === 'image' && !picture && !isPictureLink(content)) {
      throw new RequestError('A picture link must be a https address.')
    }
    const correction = page === 'verse' ? parseLineCorrection(content) : null
    if (typeof correction === 'string') throw new RequestError(correction)
    if (correction) content = JSON.stringify(correction)
    requireString(body, 'recaptchaToken', 4000)
    const userId = await callerId(request, service)
    if (!userId) throw new RequestError('Sign in to send feedback.', 401)
    await enforceLimit(service, 'feedback', ip, userId, picture !== null)
    if (correction) await checkLineCorrection(service, pageId, userId, correction)
    await requireCaptcha(body, ip)
    const row = { page, page_id: pageId, content, field, ip_address: ip, created_by: userId }
    if (picture) await insertWithPicture(service, picture, row)
    else await insert(service, 'feedbacks', row)
    return json({ success: true })
  }

  throw new RequestError('`kind` must be contact or feedback.')
})
