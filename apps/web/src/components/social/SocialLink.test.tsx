// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { SocialLink } from './SocialLink'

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

afterEach(cleanup)

function renderLink(href: string) {
  render(
    <SocialLink href={href} owner="Thike">
      Profile
    </SocialLink>,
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
    expect(screen.queryByText(/If this is empty/)).toBeNull()
  })

  it('leaves a note behind a Facebook frame, which can be empty', async () => {
    fireEvent.click(renderLink('https://www.facebook.com/ThikeCruz'))
    const frame = await screen.findByTitle('Thike on Facebook')
    expect(screen.queryByText(/If this is empty/)).toBeNull()
    fireEvent.load(frame)
    expect(screen.getByText(/If this is empty, Facebook does not show this profile/)).toBeTruthy()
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
