import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

async function renderBootstrap(indexable: string) {
  vi.stubEnv('VITE_GOOGLE_ANALYTICS_ID', 'G-TEST')
  vi.stubEnv('VITE_INDEXABLE', indexable)
  vi.resetModules()
  const { GoogleAnalyticsBootstrap } = await import('./GoogleAnalytics')
  return renderToStaticMarkup(<GoogleAnalyticsBootstrap nonce="n" />)
}

afterEach(() => vi.unstubAllEnvs())

describe('GoogleAnalyticsBootstrap', () => {
  it('renders nothing on staging, even with an id', async () => {
    expect(await renderBootstrap('')).toBe('')
  })

  it('renders the tag on the live site', async () => {
    expect(await renderBootstrap('true')).toContain('gtag(\'config\',"G-TEST"')
  })
})
