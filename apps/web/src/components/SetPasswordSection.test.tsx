// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DataError } from '@battlerapph/data'
import { useAuthStore } from '#/store/useAuthStore'

const setOwnPassword = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  setOwnPassword,
}))

import SetPasswordSection, { PASSWORD_CHANGED_MESSAGE } from './SetPasswordSection'

const signIn = (role: string) =>
  useAuthStore.setState({
    userId: 'u1',
    user: {
      _id: 'u1',
      firstName: 'Boss',
      lastName: 'One',
      emailAddress: 'boss@example.com',
      username: 'boss123',
      role,
      signedInVia: 'DEFAULT',
      hideResults: false,
    },
  })

const renderSection = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SetPasswordSection />
    </QueryClientProvider>,
  )

const openButton = () => screen.getByRole('button', { name: 'Set new password' })
const newPassword = () => screen.getByLabelText('New password') as HTMLInputElement
const submit = (password: string, confirmation = password) => {
  fireEvent.change(newPassword(), { target: { value: password } })
  fireEvent.change(screen.getByLabelText('Confirm new password'), { target: { value: confirmation } })
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))
}

beforeEach(() => {
  setOwnPassword.mockReset()
})

afterEach(() => {
  cleanup()
  useAuthStore.getState().reset()
})

describe('SetPasswordSection', () => {
  it.each(['user', 'admin'])('shows nothing to the role %s', (role) => {
    signIn(role)

    expect(renderSection().container.innerHTML).toBe('')
  })

  it('shows nothing to signed-out visitors', () => {
    expect(renderSection().container.innerHTML).toBe('')
  })

  it("changes the superadmin's own password and closes the form", async () => {
    signIn('superadmin')
    setOwnPassword.mockResolvedValue(undefined)
    renderSection()

    fireEvent.click(openButton())
    expect(document.activeElement).toBe(newPassword())
    submit('new-password')

    expect(await screen.findByText(PASSWORD_CHANGED_MESSAGE)).toBeTruthy()
    expect(setOwnPassword.mock.calls[0][0]).toBe('new-password')
    expect(screen.queryByLabelText('New password')).toBeNull()
  })

  it.each([
    ['1234567', '1234567', 'Password must be at least 8 characters'],
    ['x'.repeat(73), 'x'.repeat(73), 'Password can have at most 72 characters'],
    ['new-password', 'other-password', 'Passwords do not match'],
  ])('refuses %s confirmed as %s without sending it', async (password, confirmation, message) => {
    signIn('superadmin')
    renderSection()

    fireEvent.click(openButton())
    submit(password, confirmation)

    expect(await screen.findByText(message)).toBeTruthy()
    expect(setOwnPassword).not.toHaveBeenCalled()
  })

  it('keeps the form open with the reason when the password is refused', async () => {
    signIn('superadmin')
    setOwnPassword.mockRejectedValue(new DataError('New password should be different'))
    renderSection()

    fireEvent.click(openButton())
    submit('same-password')

    expect(await screen.findByText('New password should be different')).toBeTruthy()
    expect(newPassword().value).toBe('same-password')
  })

  it('forgets what was typed on cancel and returns focus', async () => {
    signIn('superadmin')
    renderSection()

    fireEvent.click(openButton())
    fireEvent.change(newPassword(), { target: { value: 'half-typed' } })
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(document.activeElement).toBe(openButton()))
    fireEvent.click(openButton())
    expect(newPassword().value).toBe('')
    expect(setOwnPassword).not.toHaveBeenCalled()
  })
})
