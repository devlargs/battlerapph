// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitMatchupCorrection = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitMatchupCorrection,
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

import { SuggestMatchupCorrectionDialog } from './SuggestMatchupCorrectionDialog'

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
      showFeedback: false,
    },
  })

const lineup = 'Abra & Loonie vs Shehyee & Smugglaz'
const renderDialog = () =>
  render(<SuggestMatchupCorrectionDialog battleId="btl_1" lineup={lineup} onClose={() => {}} />)
const textbox = () => screen.getByLabelText('What’s wrong?') as HTMLTextAreaElement
const sendButton = () => screen.getByRole('button', { name: /Send correction|Sign in to send/ }) as HTMLButtonElement

beforeEach(() => {
  submitMatchupCorrection.mockReset()
  getRecaptchaToken.mockReset().mockResolvedValue('token')
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ userId: null, user: null })
  useAuthPrompt.setState({ isOpen: false })
})

describe('SuggestMatchupCorrectionDialog', () => {
  it('shows the current lineup and starts empty', () => {
    signIn()
    renderDialog()
    expect(screen.getByText(lineup)).toBeTruthy()
    expect(textbox().value).toBe('')
    expect(sendButton().disabled).toBe(true)
  })

  it('sends the correction and shows where to follow it', async () => {
    signIn()
    submitMatchupCorrection.mockResolvedValue('ok')
    renderDialog()
    fireEvent.change(textbox(), { target: { value: 'Loonie was not in this battle' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitMatchupCorrection).toHaveBeenCalledWith({
        battleId: 'btl_1',
        suggested: 'Loonie was not in this battle',
        recaptchaToken: 'token',
      }),
    )
    expect((await screen.findByRole('status')).textContent).toMatch(/lineup correction was sent for review/)
    expect(screen.getByRole('link', { name: 'Your feedback' }).getAttribute('href')).toBe('/account/feedbacks')
  })

  it('says when it is too long', () => {
    signIn()
    renderDialog()
    fireEvent.change(textbox(), { target: { value: 'a'.repeat(1001) } })
    expect(screen.getByText('Keep it under 1,000 characters.')).toBeTruthy()
    expect(sendButton().disabled).toBe(true)
  })

  it('opens sign-in for signed-out visitors and keeps the draft', () => {
    renderDialog()
    fireEvent.change(textbox(), { target: { value: 'Wrong sides' } })
    fireEvent.click(sendButton())
    expect(useAuthPrompt.getState().isOpen).toBe(true)
    expect(submitMatchupCorrection).not.toHaveBeenCalled()
    act(() => useAuthPrompt.setState({ isOpen: false }))
    expect(textbox().value).toBe('Wrong sides')
  })

  it('shows a refusal and keeps the draft', async () => {
    signIn()
    submitMatchupCorrection.mockResolvedValue('rate_limited')
    renderDialog()
    fireEvent.change(textbox(), { target: { value: 'Wrong sides' } })
    fireEvent.click(sendButton())
    expect((await screen.findByRole('alert')).textContent).toBe('Too many messages. Please try again later.')
    expect(textbox().value).toBe('Wrong sides')
  })
})
