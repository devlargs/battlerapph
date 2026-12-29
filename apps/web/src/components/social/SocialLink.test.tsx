// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { SocialLink } from './SocialLink'

const FACEBOOK = 'https://www.facebook.com/ThikeCruz'
const INSTAGRAM = 'https://www.instagram.com/thikecruz'

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function close() {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderLink(href: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SocialLink href={href} owner="Thike">
        Profile
      </SocialLink>
    </QueryClientProvider>,
  )
  return screen.getByRole('link', { name: 'Profile' })
}

describe('SocialLink', () => {
  it('shows the profile in a window that also opens a new tab', async () => {
    const link = renderLink(INSTAGRAM)
    expect(document.querySelector('iframe')).toBeNull()
    expect(fireEvent.click(link)).toBe(false)
    await screen.findByRole('dialog', { name: 'Thike on Instagram' })
    expect(screen.getByTitle('Thike on Instagram').getAttribute('src')).toBe(`${INSTAGRAM}/embed/`)
    const newTab = screen.getByRole('link', { name: 'Open in new tab' })
    expect(newTab.getAttribute('href')).toBe(INSTAGRAM)
    expect(newTab.getAttribute('target')).toBe('_blank')
  })

  it('says nothing of its own once a profile has loaded', async () => {
    fireEvent.click(renderLink(INSTAGRAM))
    const frame = await screen.findByTitle('Thike on Instagram')
    expect(screen.getByText('Loading Instagram…')).toBeTruthy()
    fireEvent.load(frame)
    expect(screen.queryByText('Loading Instagram…')).toBeNull()
  })

  it('frames a Facebook page that has a full card', async () => {
    const ask = vi.fn(async (_address: string) => Response.json({ framed: true }))
    vi.stubGlobal('fetch', ask)
    const link = renderLink(FACEBOOK)
    expect(ask).not.toHaveBeenCalled()
    fireEvent.click(link)
    expect(await screen.findByText('Loading Facebook…')).toBeTruthy()
    expect(await screen.findByTitle('Thike on Facebook')).toBeTruthy()
    expect(ask.mock.calls[0][0]).toBe(`/social/facebook?page=${encodeURIComponent(FACEBOOK)}`)
    expect(screen.getAllByRole('link', { name: 'Open in new tab' })).toHaveLength(1)
  })

  it.each([
    ['has no full card', async () => Response.json({ framed: false })],
    ['cannot be asked about', async () => Promise.reject(new Error('offline'))],
  ])('shows the panel for a Facebook page that %s', async (_, ask) => {
    vi.stubGlobal('fetch', ask)
    fireEvent.click(renderLink(FACEBOOK))
    expect(await screen.findByText('Facebook shows this page only on Facebook.')).toBeTruthy()
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByText('facebook.com/ThikeCruz')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open in new tab' }).getAttribute('href')).toBe(FACEBOOK)
  })

  it('closes and gives the focus back to the link', async () => {
    const link = renderLink(INSTAGRAM)
    fireEvent.click(link)
    fireEvent.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(link)
  })

  it('leaves a modified click to the browser', () => {
    expect(fireEvent.click(renderLink(INSTAGRAM), { metaKey: true })).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows a listed website in the window', async () => {
    expect(fireEvent.click(renderLink('https://www.fliptop.com.ph'))).toBe(false)
    const frame = await screen.findByTitle('Thike on fliptop.com.ph')
    expect(frame.getAttribute('src')).toBe('https://www.fliptop.com.ph/')
  })

  it('names a profile that cannot be shown and offers it in a new tab', async () => {
    const link = renderLink('https://twitter.com/jonprotege')
    expect(fireEvent.click(link)).toBe(false)
    await screen.findByRole('dialog', { name: 'Thike on X' })
    expect(document.querySelector('iframe')).toBeNull()
    expect(screen.getByText('twitter.com/jonprotege')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open in new tab' }).getAttribute('href')).toBe('https://twitter.com/jonprotege')
  })
})
