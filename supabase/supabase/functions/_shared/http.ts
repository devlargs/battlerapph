import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2'

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export class RequestError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message)
  }
}

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

export function serve(handler: (request: Request) => Promise<Response>) {
  Deno.serve(async (request) => {
    if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
    if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405)
    try {
      return await handler(request)
    } catch (error) {
      if (error instanceof RequestError) return json({ error: error.message }, error.status)
      console.error(error)
      return json({ error: 'Something went wrong. Please try again.' }, 500)
    }
  })
}

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json()
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>
  } catch {
    // fall through
  }
  throw new RequestError('The request body must be a JSON object.')
}

export function requireString(body: Record<string, unknown>, key: string, max = 5000): string {
  const value = body[key]
  if (typeof value !== 'string' || value.trim() === '') throw new RequestError(`\`${key}\` is required.`)
  const trimmed = value.trim()
  if (trimmed.length > max) throw new RequestError(`\`${key}\` is too long.`)
  return trimmed
}

export function optionalString(body: Record<string, unknown>, key: string, max = 5000): string | null {
  const value = body[key]
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string') throw new RequestError(`\`${key}\` must be a string.`)
  const trimmed = value.trim()
  if (trimmed.length > max) throw new RequestError(`\`${key}\` is too long.`)
  return trimmed || null
}

export function serviceClient(): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// The signed-in caller, or null for a visitor (anon key or no header).
export async function callerId(request: Request, service: SupabaseClient): Promise<string | null> {
  const header = request.headers.get('Authorization') ?? ''
  const token = header.replace(/^Bearer\s+/i, '')
  if (!token || token === Deno.env.get('SUPABASE_ANON_KEY')) return null
  const { data, error } = await service.auth.getUser(token)
  if (error || !data.user) return null
  return data.user.id
}

export async function callerRole(service: SupabaseClient, userId: string | null): Promise<string | null> {
  if (!userId) return null
  const { data } = await service.from('profiles').select('role').eq('id', userId).maybeSingle()
  return data?.role ?? null
}

export async function requireRole(request: Request, service: SupabaseClient, roles: string[]): Promise<string> {
  const userId = await callerId(request, service)
  if (!userId) throw new RequestError('Sign in first.', 401)
  const role = await callerRole(service, userId)
  if (!role || !roles.includes(role)) throw new RequestError('You do not have permission to do that.', 403)
  return userId
}

function bearer(request: Request): string {
  return (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
}

// True when the token is one of the project's secret (service-role) keys,
// legacy JWT or sb_secret_…: only those may call the Auth admin API. The
// function env's SUPABASE_SERVICE_ROLE_KEY may be the other form, so a string
// compare is not enough.
export async function isSecretKey(token: string): Promise<boolean> {
  if (!token || token === Deno.env.get('SUPABASE_ANON_KEY')) return false
  if (token === Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')) return true
  const probe = createClient(Deno.env.get('SUPABASE_URL')!, token, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { error } = await probe.auth.admin.listUsers({ page: 1, perPage: 1 })
  return !error
}

// An admin session, or a caller holding the project's secret key (scripts).
export async function requireAdminOrSecretKey(request: Request, service: SupabaseClient, roles: string[]): Promise<void> {
  const userId = await callerId(request, service)
  if (userId) {
    const role = await callerRole(service, userId)
    if (!role || !roles.includes(role)) throw new RequestError('You do not have permission to do that.', 403)
    return
  }
  if (await isSecretKey(bearer(request))) return
  throw new RequestError('Sign in first.', 401)
}

// The hosted gateway sets cf-connecting-ip and sb-forwarded-for itself and a
// client cannot supply them (checked 2026-12-06, issue #16). x-forwarded-for
// and x-real-ip are only a fallback for the local stack.
export function clientIp(request: Request): string {
  const header = (name: string) => request.headers.get(name)?.split(',')[0]?.trim() || ''
  return (
    header('cf-connecting-ip') || header('sb-forwarded-for') || header('x-forwarded-for') || header('x-real-ip')
  )
}
