// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'

import { renderToString } from 'react-dom/server'
import ContactForm from './ContactForm'

const submitContactMessage = vi.fn()

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitContactMessage: (input: unknown) => submitContactMessage(input),
}))
vi.mock('#/services/recaptcha', () => ({
  preloadRecaptcha: () => {},
  getRecaptchaToken: async () => 'token',
}))

beforeEach(() => submitContactMessage.mockReset())
afterEach(cleanup)

function fill(values: Partial<Record<'First name' | 'Last name' | 'Email' | 'Message', string>>) {
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  }
}

const send = () => fireEvent.click(screen.getByRole('button', { name: 'Send message' }))

describe('ContactForm', () => {
  it('stays disabled in the server HTML until the page can send it', () => {
    const html = renderToString(<ContactForm />)
    expect(html.match(/<(input|textarea|button)[^>]*disabled=""/g)).toHaveLength(5)
  })

  it('sends the message and shows it was sent', async () => {
    submitContactMessage.mockResolvedValue('ok')
    render(<ContactForm />)
    fill({ 'First name': 'Juan', 'Last name': 'Dela Cruz', Email: 'juan@example.com', Message: 'Hello' })
    send()

    expect(await screen.findByText(/Message sent/)).toBeTruthy()
    expect(submitContactMessage).toHaveBeenCalledWith({
      firstName: 'Juan',
      lastName: 'Dela Cruz',
      email: 'juan@example.com',
      message: 'Hello',
      recaptchaToken: 'token',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Send another' }))
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toBe('')
  })

  it('says what is missing without sending', () => {
    render(<ContactForm />)
    fill({ 'First name': 'Juan', 'Last name': 'Dela Cruz', Email: 'juan@example.com' })
    send()

    expect(screen.getByText('Write your message.')).toBeTruthy()
    expect(screen.getByLabelText('Message').getAttribute('aria-invalid')).toBe('true')
    expect(submitContactMessage).not.toHaveBeenCalled()
  })

  it('rejects an email without a domain', () => {
    render(<ContactForm />)
    fill({ 'First name': 'Juan', 'Last name': 'Dela Cruz', Email: 'juan@example', Message: 'Hi' })
    send()

    expect(screen.getByText('That email address is not valid.')).toBeTruthy()
    expect(submitContactMessage).not.toHaveBeenCalled()
  })

  it('keeps the text when the service refuses', async () => {
    submitContactMessage.mockResolvedValue('rate_limited')
    render(<ContactForm />)
    fill({ 'First name': 'Juan', 'Last name': 'Dela Cruz', Email: 'juan@example.com', Message: 'Hello' })
    send()

    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Too many messages. Please try again later.'))
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toBe('Hello')
  })
})
