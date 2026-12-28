// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitFactsCorrection = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())
const notify = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitFactsCorrection,
}))

vi.mock('#/services/recaptcha', () => ({
  getRecaptchaToken,
  preloadRecaptcha: vi.fn(),
}))

vi.mock('#/store/useToastArea', () => ({ notify }))

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}))

import { SuggestFactsCorrectionDialog } from './SuggestFactsCorrectionDialog'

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

const choices = [
  { label: 'Date', listed: 'Jul 06, 2012' },
  { label: 'Venue', listed: 'B-Side' },
  { label: 'Winners', listed: 'Hidden' },
]
const renderDialog = () =>
  render(<SuggestFactsCorrectionDialog page="battle" pageId="btl_1" choices={choices} onClose={() => {}} />)
const textbox = () => screen.getByLabelText('What should it be?') as HTMLTextAreaElement
const factSelect = () => screen.getByLabelText('Which fact?') as HTMLSelectElement
const sendButton = () => screen.getByRole('button', { name: /Send correction|Sign in to send/ }) as HTMLButtonElement

beforeEach(() => {
  submitFactsCorrection.mockReset()
  notify.mockReset()
  getRecaptchaToken.mockReset().mockResolvedValue('token')
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ userId: null, user: null })
  useAuthPrompt.setState({ isOpen: false })
})

describe('SuggestFactsCorrectionDialog', () => {
  it('starts on the first fact with what is listed now', () => {
    signIn()
    renderDialog()
    expect(factSelect().value).toBe('Date')
    expect(screen.getByText('Jul 06, 2012')).toBeTruthy()
    expect(textbox().value).toBe('')
    expect(sendButton().disabled).toBe(true)
  })

  it('shows the listed value of the picked fact, and none for something else', () => {
    signIn()
    renderDialog()
    fireEvent.change(factSelect(), { target: { value: 'Winners' } })
    expect(screen.getByText('Hidden')).toBeTruthy()
    fireEvent.change(factSelect(), { target: { value: 'Something else' } })
    expect(screen.queryByText('Listed now')).toBeNull()
  })

  it('sends the picked fact with the correction', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    renderDialog()
    fireEvent.change(factSelect(), { target: { value: 'Venue' } })
    fireEvent.change(textbox(), { target: { value: 'It was at Tondo' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'battle',
        pageId: 'btl_1',
        fact: 'Venue',
        suggested: 'It was at Tondo',
        recaptchaToken: 'token',
      }),
    )
    expect((await screen.findByRole('status')).textContent).toMatch(/sent for review/)
    expect(screen.getByRole('link', { name: 'Your feedback' }).getAttribute('href')).toBe('/account/settings')
  })

  it('sends a battle history correction with its own wording', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    render(
      <SuggestFactsCorrectionDialog
        page="emcee"
        pageId="emc_1"
        choices={[{ label: 'A missing battle', listed: '12 battles listed' }]}
        wording={{ choice: 'Which battle?', text: 'What should change?', placeholder: 'Details' }}
        onClose={() => {}}
      />,
    )
    expect((screen.getByLabelText('Which battle?') as HTMLSelectElement).value).toBe('A missing battle')
    expect(screen.getByText('12 battles listed')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('What should change?'), { target: { value: 'vs Sinio at Ahon 4' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'emcee',
        pageId: 'emc_1',
        fact: 'A missing battle',
        suggested: 'vs Sinio at Ahon 4',
        recaptchaToken: 'token',
      }),
    )
    expect(getRecaptchaToken).toHaveBeenCalledWith('emcee_facts')
  })

  it('sends an event correction with the event action', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    render(<SuggestFactsCorrectionDialog page="event" pageId="evt_1" choices={choices} onClose={() => {}} />)
    fireEvent.change(textbox(), { target: { value: 'It was Jul 07' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'event',
        pageId: 'evt_1',
        fact: 'Date',
        suggested: 'It was Jul 07',
        recaptchaToken: 'token',
      }),
    )
    expect(getRecaptchaToken).toHaveBeenCalledWith('event_facts')
  })

  it('sends a venue correction with the location action', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    render(<SuggestFactsCorrectionDialog page="location" pageId="loc_1" choices={choices} onClose={() => {}} />)
    fireEvent.change(textbox(), { target: { value: 'It was Jul 07' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'location',
        pageId: 'loc_1',
        fact: 'Date',
        suggested: 'It was Jul 07',
        recaptchaToken: 'token',
      }),
    )
    expect(getRecaptchaToken).toHaveBeenCalledWith('location_facts')
  })

  it('sends a tournament correction with the tournament action', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    render(<SuggestFactsCorrectionDialog page="tournament" pageId="trn_1" choices={choices} onClose={() => {}} />)
    fireEvent.change(textbox(), { target: { value: 'It was Jul 07' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'tournament',
        pageId: 'trn_1',
        fact: 'Date',
        suggested: 'It was Jul 07',
        recaptchaToken: 'token',
      }),
    )
    expect(getRecaptchaToken).toHaveBeenCalledWith('tournament_facts')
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
    fireEvent.change(textbox(), { target: { value: 'Jul 07' } })
    fireEvent.click(sendButton())
    expect(useAuthPrompt.getState().isOpen).toBe(true)
    expect(submitFactsCorrection).not.toHaveBeenCalled()
    act(() => useAuthPrompt.setState({ isOpen: false }))
    expect(textbox().value).toBe('Jul 07')
  })

  it('shows a refusal and keeps the draft', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('rate_limited')
    renderDialog()
    fireEvent.change(textbox(), { target: { value: 'Jul 07' } })
    fireEvent.click(sendButton())
    expect((await screen.findByRole('alert')).textContent).toBe('Too many messages. Please try again later.')
    expect(textbox().value).toBe('Jul 07')
  })

  const holdAnswer = () => {
    let answer!: (result: string) => void
    submitFactsCorrection.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)))
    return (result: string) => act(async () => answer(result))
  }

  const openAndSend = (pageId: string) => {
    signIn()
    const view = render(
      <SuggestFactsCorrectionDialog page="battle" pageId={pageId} choices={choices} onClose={() => {}} />,
    )
    fireEvent.change(factSelect(), { target: { value: 'Venue' } })
    fireEvent.change(textbox(), { target: { value: 'Tondo' } })
    fireEvent.click(sendButton())
    return view
  }

  it('confirms before the server answers', async () => {
    const answer = holdAnswer()
    openAndSend('btl_instant')
    expect(screen.getByRole('status').textContent).toMatch(/sent for review/)
    expect(screen.queryByText(/Sending/)).toBeNull()
    await answer('ok')
    expect(screen.getByRole('status').textContent).toMatch(/sent for review/)
    expect(notify).not.toHaveBeenCalled()
  })

  it('keeps a suggestion that fails after closing for the next opening', async () => {
    const answer = holdAnswer()
    openAndSend('btl_closed').unmount()
    await answer('rate_limited')
    expect(notify).toHaveBeenCalledWith('error', 'Too many messages. Please try again later.')

    render(<SuggestFactsCorrectionDialog page="battle" pageId="btl_closed" choices={choices} onClose={() => {}} />)
    expect(factSelect().value).toBe('Venue')
    expect(textbox().value).toBe('Tondo')
    expect(screen.getByRole('alert').textContent).toBe('Too many messages. Please try again later.')
  })

  it('leaves another suggestion being written alone when one fails', async () => {
    const answer = holdAnswer()
    openAndSend('btl_another')
    fireEvent.click(screen.getByRole('button', { name: 'Send another' }))
    fireEvent.change(textbox(), { target: { value: 'Jul 07' } })
    await answer('network_error')
    expect(textbox().value).toBe('Jul 07')
    expect(notify).toHaveBeenCalledTimes(1)
  })
})
