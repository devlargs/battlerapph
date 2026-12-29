import { afterEach, describe, expect, it, vi } from 'vitest'
import { facebookFrameResponse } from './facebook-frame'

const ask = (page: string) =>
  facebookFrameResponse(new Request(`https://battlerap.ph/social/facebook?${new URLSearchParams({ page })}`))

afterEach(() => vi.unstubAllGlobals())

describe('facebookFrameResponse', () => {
  it.each([
    ['"PagePluginV2.react"', true],
    ['"PagePluginTabContainer"', false],
  ])('answers from what Facebook gives: %s', async (html, framed) => {
    const fetchPage = vi.fn(async (_address: string) => new Response(html))
    vi.stubGlobal('fetch', fetchPage)
    const response = await ask('https://www.facebook.com/mcanygma')
    expect(await response.json()).toEqual({ framed })
    expect(response.headers.get('cache-control')).toContain('max-age')
    expect(fetchPage.mock.calls[0][0]).toMatch(/^https:\/\/www\.facebook\.com\/plugins\/page\.php\?/)
  })

  it.each([
    ['refuses', async () => new Response('', { status: 429 })],
    ['cannot be reached', async () => Promise.reject(new Error('timeout'))],
  ])('does not frame, or remember, when Facebook %s', async (_, fetchPage) => {
    vi.stubGlobal('fetch', fetchPage)
    const response = await ask('https://www.facebook.com/mcanygma')
    expect(await response.json()).toEqual({ framed: false })
    expect(response.headers.get('cache-control')).toBe('no-store')
  })

  it.each(['', 'https://example.com/', 'https://www.instagram.com/mcanygma', 'http://localhost:3000/'])(
    'asks nothing for %s',
    async (page) => {
      const fetchPage = vi.fn()
      vi.stubGlobal('fetch', fetchPage)
      expect((await ask(page)).status).toBe(400)
      expect(fetchPage).not.toHaveBeenCalled()
    },
  )
})
