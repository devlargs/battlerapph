import { FRAMEABLE_WEBSITES } from './social-embed'

const ANY_SUPABASE_PROJECT = 'https://*.supabase.co'

const RECAPTCHA_HOSTS = [
  'https://www.google.com/recaptcha/',
  'https://www.gstatic.com/recaptcha/',
]

const GOOGLE_ANALYTICS_HOSTS = [
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://*.googletagmanager.com',
]

const SOCIAL_PROFILE_HOSTS = [
  'https://www.facebook.com',
  'https://web.facebook.com',
  'https://www.instagram.com',
  'https://open.spotify.com',
]

export const securityHeaders = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'document-isolation-policy': 'isolate-and-credentialless',
} as const

function supabaseOrigins(supabaseUrl: string | undefined): Array<string> {
  if (!supabaseUrl) return [ANY_SUPABASE_PROJECT, 'wss://*.supabase.co']
  try {
    const { host, protocol } = new URL(supabaseUrl)
    const socketProtocol = protocol === 'http:' ? 'ws:' : 'wss:'
    return [`${protocol}//${host}`, `${socketProtocol}//${host}`]
  } catch {
    return [ANY_SUPABASE_PROJECT, 'wss://*.supabase.co']
  }
}

export function createNonce(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return btoa(String.fromCharCode(...bytes))
}

export function contentSecurityPolicy({
  nonce,
  supabaseUrl,
}: {
  nonce: string
  supabaseUrl?: string
}): string {
  const directives: Record<string, Array<string>> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      `'nonce-${nonce}'`,
      'https://www.googletagmanager.com',
      'https://www.youtube.com',
      ...RECAPTCHA_HOSTS,
    ],
    'style-src': ["'self'", "'unsafe-inline'"],
    'font-src': ["'self'", 'data:'],
    'img-src': ["'self'", 'data:', 'blob:', 'https:'],
    'connect-src': [
      "'self'",
      ...supabaseOrigins(supabaseUrl),
      ...GOOGLE_ANALYTICS_HOSTS,
      'https://www.google.com/recaptcha/',
    ],
    'frame-src': [
      'https://www.youtube.com',
      'https://www.youtube-nocookie.com',
      'https://www.google.com',
      ...SOCIAL_PROFILE_HOSTS,
      ...FRAMEABLE_WEBSITES,
    ],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}
