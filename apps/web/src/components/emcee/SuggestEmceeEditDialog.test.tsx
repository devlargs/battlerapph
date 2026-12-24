// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitEmceeEdit = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitEmceeEdit,
}))

vi.mock('#/services/recaptcha', () => ({
  getRecaptchaToken,
  preloadRecaptcha: vi.fn(),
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
