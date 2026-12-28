// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitEmceeEdit = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())
const preparePicture = vi.hoisted(() => vi.fn())
const readClipboard = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitEmceeEdit,
}))

vi.mock('#/services/recaptcha', () => ({
  getRecaptchaToken,
  preloadRecaptcha: vi.fn(),
}))

vi.mock('#/services/suggested-picture', () => ({
  PICTURE_FILE_TYPES: 'image/png',
  canReadClipboard: () => true,
  preparePicture,
  readClipboard,
}))

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}))

import { SuggestEmceeEditDialog } from './SuggestEmceeEditDialog'

const emcee = {
  _id: 'emc_1',
  alias: 'Loonie',
  image: 'https://cdn.example/now.webp',
  firstName: 'Marlon',
  lastName: 'Peroramas',
  shortDescription: null,
  longDescription: 'Old bio',
  facebook: null,
  instagram: null,
  twitter: null,
  youtube: null,
  spotify: null,
}

const signIn = () =>
  useAuthStore.setState({
    userId: 'u1',
    user: {
      _id: 'u1',
      firstName: 'Fan',
      lastName: 'One',
      emailAddress: 'fan@example.com',
      username: 'fan123',
      role: 'USER',
      signedInVia: 'DEFAULT',
      hideResults: false,
    },
  })

const suggestion = () => screen.getByLabelText('Your suggestion') as HTMLInputElement
const sendButton = () => screen.getByRole('button', { name: /Send suggestion|Sign in to send/ }) as HTMLButtonElement

beforeEach(() => {
  submitEmceeEdit.mockReset()
  preparePicture.mockReset().mockResolvedValue({ dataUrl: 'data:image/webp;base64,QUJD', base64: 'QUJD' })
  readClipboard.mockReset()
  getRecaptchaToken.mockReset().mockResolvedValue('token')
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ userId: null, user: null })
  useAuthPrompt.setState({ isOpen: false })
})

describe('SuggestEmceeEditDialog', () => {
  it('starts on the bio with its current value', () => {
    signIn()
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    expect((screen.getByLabelText('Detail') as HTMLSelectElement).value).toBe('longDescription')
    expect(suggestion().value).toBe('Old bio')
    expect(sendButton().disabled).toBe(true)
  })

  it('sends a changed bio and shows where to follow it', async () => {
    signIn()
    submitEmceeEdit.mockResolvedValue('ok')
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    fireEvent.change(suggestion(), { target: { value: 'New bio' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitEmceeEdit).toHaveBeenCalledWith({
        emceeId: 'emc_1',
        field: 'longDescription',
        current: 'Old bio',
        suggested: 'New bio',
        recaptchaToken: 'token',
      }),
    )
    expect((await screen.findByRole('status')).textContent).toMatch(/bio suggestion was sent for review/)
    expect(screen.getByRole('link', { name: 'Your feedback' }).getAttribute('href')).toBe('/account/settings')
  })

  it('asks for a web address on social links', () => {
    signIn()
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    fireEvent.change(screen.getByLabelText('Detail'), { target: { value: 'instagram' } })
    expect(screen.getByText('Not on the profile yet')).toBeTruthy()
    fireEvent.change(suggestion(), { target: { value: 'instagram.com/loonie' } })
    expect(screen.getByText(/starting with https/)).toBeTruthy()
    expect(sendButton().disabled).toBe(true)
  })

  it('keeps drafts per detail', () => {
    signIn()
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    fireEvent.change(suggestion(), { target: { value: 'Draft bio' } })
    fireEvent.change(screen.getByLabelText('Detail'), { target: { value: 'alias' } })
    expect(suggestion().value).toBe('Loonie')
    fireEvent.change(screen.getByLabelText('Detail'), { target: { value: 'longDescription' } })
    expect(suggestion().value).toBe('Draft bio')
  })

  it('opens sign-in for signed-out visitors and keeps the draft', () => {
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    fireEvent.change(suggestion(), { target: { value: 'New bio' } })
    fireEvent.click(sendButton())
    expect(useAuthPrompt.getState().isOpen).toBe(true)
    expect(submitEmceeEdit).not.toHaveBeenCalled()
    act(() => useAuthPrompt.setState({ isOpen: false }))
    expect(suggestion().value).toBe('New bio')
  })

  it('shows a refusal and keeps the draft', async () => {
    signIn()
    submitEmceeEdit.mockResolvedValue('rate_limited')
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    fireEvent.change(suggestion(), { target: { value: 'New bio' } })
    fireEvent.click(sendButton())
    expect((await screen.findByRole('alert')).textContent).toBe('Too many messages. Please try again later.')
    expect(suggestion().value).toBe('New bio')
  })
})

describe('SuggestEmceeEditDialog avatar', () => {
  const photo = new File(['x'], 'photo.png', { type: 'image/png' })
  const linkInput = () => screen.getByLabelText('Or a picture link') as HTMLInputElement
  const suggestedPicture = () => screen.queryByAltText('Your suggestion for Loonie') as HTMLImageElement | null

  const openAvatar = () => {
    signIn()
    render(<SuggestEmceeEditDialog emcee={emcee} onClose={() => {}} />)
    fireEvent.change(screen.getByLabelText('Detail'), { target: { value: 'image' } })
  }

  it('shows the current picture and waits for a new one', () => {
    openAvatar()
    expect(screen.getByAltText('Loonie now').getAttribute('src')).toBe('https://cdn.example/now.webp')
    expect(suggestedPicture()).toBeNull()
    expect(sendButton().disabled).toBe(true)
  })

  it('sends a browsed picture', async () => {
    submitEmceeEdit.mockResolvedValue('ok')
    openAvatar()
    fireEvent.change(screen.getByLabelText('Picture file'), { target: { files: [photo] } })
    await waitFor(() => expect(suggestedPicture()?.src).toBe('data:image/webp;base64,QUJD'))
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitEmceeEdit).toHaveBeenCalledWith(
        expect.objectContaining({ emceeId: 'emc_1', field: 'image', picture: 'QUJD' }),
      ),
    )
    expect((await screen.findByRole('status')).textContent).toMatch(/avatar suggestion was sent for review/)
  })

  it('gives the picture back when sending it fails', async () => {
    submitEmceeEdit.mockResolvedValue('rate_limited')
    openAvatar()
    fireEvent.change(screen.getByLabelText('Picture file'), { target: { files: [photo] } })
    await waitFor(() => expect(suggestedPicture()).toBeTruthy())
    fireEvent.click(sendButton())
    expect(screen.getByRole('status').textContent).toMatch(/avatar suggestion was sent for review/)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Too many messages/)
    expect(suggestedPicture()?.src).toBe('data:image/webp;base64,QUJD')
    expect(sendButton().disabled).toBe(false)
  })

  it('takes a picture pasted with the keyboard and can remove it', async () => {
    openAvatar()
    fireEvent.paste(document.body, { clipboardData: { files: [photo], getData: () => '' } })
    await waitFor(() => expect(suggestedPicture()).toBeTruthy())
    expect(sendButton().disabled).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }))
    expect(suggestedPicture()).toBeNull()
    expect(sendButton().disabled).toBe(true)
  })

  it('reads the clipboard from the paste button and explains an empty one', async () => {
    openAvatar()
    readClipboard.mockResolvedValueOnce({ kind: 'empty' })
    fireEvent.click(screen.getByRole('button', { name: 'Paste' }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/no picture to paste/)
    readClipboard.mockResolvedValueOnce({ kind: 'picture', blob: photo })
    fireEvent.click(screen.getByRole('button', { name: 'Paste' }))
    await waitFor(() => expect(suggestedPicture()).toBeTruthy())
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('sends a link only once its picture opens', async () => {
    submitEmceeEdit.mockResolvedValue('ok')
    openAvatar()
    fireEvent.change(linkInput(), { target: { value: 'https://example.com/a.jpg' } })
    expect(sendButton().disabled).toBe(true)
    fireEvent.load(suggestedPicture()!)
    expect(sendButton().disabled).toBe(false)
    fireEvent.click(sendButton())
    await waitFor(() => expect(submitEmceeEdit).toHaveBeenCalled())
    expect(submitEmceeEdit.mock.calls[0][0]).toMatchObject({ field: 'image', suggested: 'https://example.com/a.jpg' })
    expect(submitEmceeEdit.mock.calls[0][0]).not.toHaveProperty('picture')
  })

  it('refuses a link that does not open a picture', () => {
    openAvatar()
    fireEvent.change(linkInput(), { target: { value: 'https://example.com/page' } })
    fireEvent.error(suggestedPicture()!)
    expect(screen.getByRole('alert').textContent).toMatch(/does not open a picture/)
    expect(sendButton().disabled).toBe(true)
  })

  it('replaces a link with a browsed picture', async () => {
    openAvatar()
    fireEvent.change(linkInput(), { target: { value: 'https://example.com/a.jpg' } })
    fireEvent.change(screen.getByLabelText('Picture file'), { target: { files: [photo] } })
    await waitFor(() => expect(suggestedPicture()?.src).toMatch(/^data:/))
    expect(linkInput().value).toBe('')
  })

  it('says when a file is not a picture', async () => {
    preparePicture.mockResolvedValue('unreadable')
    openAvatar()
    fireEvent.change(screen.getByLabelText('Picture file'), { target: { files: [photo] } })
    expect((await screen.findByRole('alert')).textContent).toMatch(/does not open as a picture/)
    expect(sendButton().disabled).toBe(true)
  })
})
