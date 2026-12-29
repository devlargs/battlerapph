// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitFactsCorrection = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())
const venues = vi.hoisted(() => ({
  data: undefined as { locations: { _id: string; name: string }[] } | undefined,
  isError: false,
  isLoading: false,
}))

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitFactsCorrection,
}))

vi.mock('#/hooks/use-locations', () => ({ useLocations: () => venues }))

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

import { JUDGES_WORDING, judgeChoices } from '#/lib/judge-choices'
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
      showFeedback: false,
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

const venueSelect = () => screen.getByRole('combobox', { name: 'What should it be?' }) as HTMLSelectElement

beforeEach(() => {
  venues.data = {
    locations: ['B-Side', 'Baraks', 'Tiu Theater'].map((name) => ({ _id: name, name })),
  }
  venues.isError = false
  submitFactsCorrection.mockReset()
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
    fireEvent.change(textbox(), { target: { value: 'It was at Tondo' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'battle',
        pageId: 'btl_1',
        fact: 'Date',
        suggested: 'It was at Tondo',
        recaptchaToken: 'token',
      }),
    )
    expect((await screen.findByRole('status')).textContent).toMatch(/sent for review/)
    expect(screen.getByRole('link', { name: 'Your feedback' }).getAttribute('href')).toBe('/account/feedbacks')
  })

  it.each(['event', 'battle'] as const)('sends a venue picked from the list on the %s page', async (page) => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    render(<SuggestFactsCorrectionDialog page={page} pageId="id_1" choices={choices} onClose={() => {}} />)
    fireEvent.change(textbox(), { target: { value: 'a date draft' } })
    fireEvent.change(factSelect(), { target: { value: 'Venue' } })
    expect([...venueSelect().options].map((option) => option.text)).toEqual([
      'Pick a venue',
      'Baraks',
      'Tiu Theater',
      'Something else',
    ])
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(sendButton().disabled).toBe(true)
    fireEvent.change(venueSelect(), { target: { value: 'Tiu Theater' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith(
        expect.objectContaining({ page, fact: 'Venue', suggested: 'Tiu Theater' }),
      ),
    )
  })

  it('takes a written venue under something else, even when the list cannot be loaded', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    venues.data = undefined
    venues.isError = true
    renderDialog()
    fireEvent.change(factSelect(), { target: { value: 'Venue' } })
    expect(screen.getByRole('alert').textContent).toMatch(/could not be loaded/)
    fireEvent.change(venueSelect(), { target: { value: 'Something else' } })
    expect(sendButton().disabled).toBe(true)
    fireEvent.change(screen.getByLabelText('Which venue?'), { target: { value: 'New gym in Pasig' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith(
        expect.objectContaining({ fact: 'Venue', suggested: 'New gym in Pasig' }),
      ),
    )
  })

  it('keeps the text box for a fact called Venue on other pages', () => {
    signIn()
    render(<SuggestFactsCorrectionDialog page="location" pageId="loc_1" choices={choices} onClose={() => {}} />)
    fireEvent.change(factSelect(), { target: { value: 'Venue' } })
    expect(textbox().tagName).toBe('TEXTAREA')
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

  it('names its last choice as the wording says', async () => {
    signIn()
    submitFactsCorrection.mockResolvedValue('ok')
    render(
      <SuggestFactsCorrectionDialog
        page="battle"
        pageId="btl_1"
        choices={judgeChoices(null, new Map(), false)}
        wording={JUDGES_WORDING}
        onClose={() => {}}
      />,
    )
    expect((screen.getByLabelText('Which judge?') as HTMLSelectElement).value).toBe('A missing judge')
    expect(screen.getByText('No judges listed yet')).toBeTruthy()
    expect(screen.queryByRole('option', { name: 'Something else' })).toBeNull()
    fireEvent.change(screen.getByLabelText('Which judge?'), { target: { value: JUDGES_WORDING.other } })
    fireEvent.change(screen.getByLabelText('What should change?'), { target: { value: 'There were five' } })
    fireEvent.click(sendButton())
    await waitFor(() =>
      expect(submitFactsCorrection).toHaveBeenCalledWith({
        page: 'battle',
        pageId: 'btl_1',
        fact: 'Something else about the judges',
        suggested: 'There were five',
        recaptchaToken: 'token',
      }),
    )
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
})
