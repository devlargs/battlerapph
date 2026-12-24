import { env } from '#/lib/env'

type Grecaptcha = {
  ready: (callback: () => void) => void
  execute: (siteKey: string, options: { action: string }) => Promise<string>
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha
  }
}

let loading: Promise<Grecaptcha> | null = null

function loadRecaptcha(siteKey: string): Promise<Grecaptcha> {
  if (loading) return loading
  loading = new Promise<Grecaptcha>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`
    script.async = true
    script.onload = () => {
      const grecaptcha = window.grecaptcha
      if (!grecaptcha) {
        reject(new Error('reCAPTCHA did not load'))
        return
      }
      grecaptcha.ready(() => resolve(grecaptcha))
    }
    script.onerror = () => reject(new Error('reCAPTCHA did not load'))
    document.head.appendChild(script)
  }).catch((error: unknown) => {
    loading = null
    throw error
  })
  return loading
}

export function isRecaptchaConfigured(): boolean {
  return Boolean(env.recaptchaSiteKey)
}

export function preloadRecaptcha(): void {
  const siteKey = env.recaptchaSiteKey
  if (!siteKey || typeof window === 'undefined') return
  void loadRecaptcha(siteKey).catch(() => undefined)
}

export async function getRecaptchaToken(action: string): Promise<string | null> {
  const siteKey = env.recaptchaSiteKey
  if (!siteKey || typeof window === 'undefined') return null
  try {
    const grecaptcha = await loadRecaptcha(siteKey)
    return await grecaptcha.execute(siteKey, { action })
  } catch {
    return null
  }
}
