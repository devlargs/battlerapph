import { describe, expect, it } from 'vitest'
import {
  contentSecurityPolicy,
  createNonce,
  securityHeaders,
} from './security-headers'

function directive(policy: string, name: string): Array<string> {
  const entry = policy
    .split('; ')
    .find((part) => part.split(' ')[0] === name)
  return entry ? entry.split(' ').slice(1) : []
}

describe('contentSecurityPolicy', () => {
  const policy = contentSecurityPolicy({
    nonce: 'abc123',
    supabaseUrl: 'https://project.supabase.co/',
  })

  it('allows inline scripts only through the nonce', () => {
    const scripts = directive(policy, 'script-src')
    expect(scripts).toContain("'nonce-abc123'")
    expect(scripts).toContain("'self'")
    expect(scripts).not.toContain("'unsafe-inline'")
    expect(scripts).not.toContain("'unsafe-eval'")
  })

  it('connects only to the configured supabase project and analytics', () => {
    const connect = directive(policy, 'connect-src')
    expect(connect).toContain('https://project.supabase.co')
    expect(connect).toContain('wss://project.supabase.co')
    expect(connect).not.toContain('https://*.supabase.co')
    expect(connect).not.toContain('https:')
  })

  it('falls back to any supabase project when the url is missing or invalid', () => {
    for (const supabaseUrl of [undefined, 'not a url']) {
      const connect = directive(
        contentSecurityPolicy({ nonce: 'n', supabaseUrl }),
        'connect-src',
      )
      expect(connect).toContain('https://*.supabase.co')
      expect(connect).toContain('wss://*.supabase.co')
    }
  })

  it('cannot be framed and blocks plugins and base hijacking', () => {
    expect(directive(policy, 'frame-ancestors')).toEqual(["'none'"])
    expect(directive(policy, 'object-src')).toEqual(["'none'"])
    expect(directive(policy, 'base-uri')).toEqual(["'self'"])
    expect(directive(policy, 'default-src')).toEqual(["'self'"])
  })

  it('allows the reCAPTCHA script and its frame', () => {
    const scripts = directive(policy, 'script-src')
    expect(scripts).toContain('https://www.google.com/recaptcha/')
    expect(scripts).toContain('https://www.gstatic.com/recaptcha/')
    expect(directive(policy, 'frame-src')).toContain('https://www.google.com')
  })

  it('loads styles and fonts only from the site itself', () => {
    expect(directive(policy, 'style-src')).toEqual(["'self'", "'unsafe-inline'"])
    expect(directive(policy, 'font-src')).toEqual(["'self'", 'data:'])
  })

  it('frames only youtube, google, the social profile networks and the listed websites', () => {
    expect(directive(policy, 'frame-src')).toEqual([
      'https://www.youtube.com',
      'https://www.youtube-nocookie.com',
      'https://www.google.com',
      'https://www.facebook.com',
      'https://web.facebook.com',
      'https://www.instagram.com',
      'https://open.spotify.com',
      'https://www.fliptop.com.ph',
      'https://www.uprisingrecords.com.ph',
    ])
  })
})

describe('createNonce', () => {
  it('returns a different base64 value each time', () => {
    const first = createNonce()
    expect(first).toMatch(/^[A-Za-z0-9+/]{22}==$/)
    expect(createNonce()).not.toBe(first)
  })
})

describe('securityHeaders', () => {
  it('sends hsts, nosniff, referrer policy and frame denial', () => {
    expect(securityHeaders).toMatchObject({
      'strict-transport-security': 'max-age=31536000; includeSubDomains',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-frame-options': 'DENY',
    })
  })

  it('loads pictures from other sites without their cookies', () => {
    expect(securityHeaders['document-isolation-policy']).toBe('isolate-and-credentialless')
  })
})
