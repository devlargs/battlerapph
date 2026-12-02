// Contact messages and page feedback from the website. Both tables have no
// client insert policy: this function checks reCAPTCHA, records the caller's
// IP, and inserts with the service role. Feedback also needs a signed-in user.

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

serve(async (request) => {
  const body = await readBody(request)
  const kind = requireString(body, 'kind', 20)
  const ip = clientIp(request)
  const service = serviceClient()

  const token = requireString(body, 'recaptchaToken', 4000)
  if (!(await verifyRecaptcha(token, ip))) throw new RequestError('Captcha check failed. Please try again.')

  if (kind === 'contact') {
    if (ip) {
      const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
      const { count } = await service
        .from('contacts')
        .select('id', { count: 'exact', head: true })
        .eq('ip_address', ip)
        .gte('created_at', since)
      if ((count ?? 0) >= 5) throw new RequestError('Too many messages. Please try again later.', 429)
    }
    const email = requireString(body, 'emailAddress', 320).toLowerCase()
    if (!EMAIL.test(email)) throw new RequestError('Email address is not valid.')
    const { error } = await service.from('contacts').insert({
      first_name: requireString(body, 'firstName', 100),
      last_name: requireString(body, 'lastName', 100),
      email,
      concern: requireString(body, 'concern', 5000),
      ip_address: ip || null,
      created_by: await callerId(request, service),
    })
    if (error) throw error
    return json({ success: true })
  }

  if (kind === 'feedback') {
    const userId = await callerId(request, service)
    if (!userId) throw new RequestError('Sign in to send feedback.', 401)
    const page = requireString(body, 'page', 20) as FeedbackPage
    if (!FEEDBACK_PAGES.includes(page)) throw new RequestError(`\`page\` must be one of ${FEEDBACK_PAGES.join(', ')}.`)
    const field = optionalString(body, 'field', 40)
    const allowed = FIELDS_BY_PAGE[page]
    if (allowed && !field) throw new RequestError('Pick which detail this feedback is about.')
    if (field && (!allowed || !allowed.includes(field))) throw new RequestError(`\`${field}\` is not a field of a ${page} page.`)
    const { error } = await service.from('feedbacks').insert({
      page,
      page_id: requireString(body, 'pageId', 200),
      content: requireString(body, 'content', 10000),
      field,
      ip_address: ip,
      created_by: userId,
    })
    if (error) throw error
    return json({ success: true })
  }

  throw new RequestError('`kind` must be contact or feedback.')
})
