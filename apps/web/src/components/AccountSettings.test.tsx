// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DataError, USERNAME_TAKEN, WRONG_CURRENT_PASSWORD } from '@battlerapph/data'
import { useAuthStore } from '#/store/useAuthStore'

const calls = vi.hoisted(() => ({
  updateUsername: vi.fn(),
  uploadProfilePicture: vi.fn(),
  removeProfilePicture: vi.fn(),
  changePassword: vi.fn(),
  prepareAvatar: vi.fn(),
  hasStoredSession: vi.fn(),
}))

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  updateUsername: calls.updateUsername,
  uploadProfilePicture: calls.uploadProfilePicture,
  removeProfilePicture: calls.removeProfilePicture,
  changePassword: calls.changePassword,
  fetchOwnProfile: () => new Promise(() => {}),
}))
vi.mock('#/services/suggested-picture', () => ({ PICTURE_FILE_TYPES: 'image/png', prepareAvatar: calls.prepareAvatar }))
vi.mock('#/services/supabase/client', () => ({ hasStoredSession: calls.hasStoredSession }))
vi.mock('#/hooks/useToast', () => ({ useToast: () => ({ showSuccess: vi.fn(), showError: vi.fn() }) }))
vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}))

import AccountSettings from './AccountSettings'

const signIn = (signedInVia = 'DEFAULT', image: string | null = null) =>
  useAuthStore.setState({
    userId: 'u1',
    isResolved: true,
    user: {
      _id: 'u1',
      firstName: 'Fan',
      lastName: 'One',
      emailAddress: 'fan@example.com',
      username: 'fan123',
      image,
      role: 'user',
      signedInVia,
      hideResults: false,
      showFeedback: false,
    },
  })

const show = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountSettings />
    </QueryClientProvider>,
  )

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { selector: 'input' }), { target: { value } })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const pickFile = () =>
  fireEvent.change(screen.getByLabelText('Picture file'), { target: { files: [new File(['x'], 'me.png')] } })

beforeEach(() => {
  vi.resetAllMocks()
  calls.hasStoredSession.mockReturnValue(false)
  useAuthStore.setState({ userId: null, user: null, isResolved: false })
})

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

describe('signed out', () => {
  it('offers to log in and shows the deletion steps, no form', () => {
    show()
    expect(screen.getAllByRole('button', { name: 'Log in' }).length).toBeGreaterThan(0)
    expect(screen.getByText('Log in to the account.')).toBeTruthy()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('waits while a stored session is being read', () => {
    calls.hasStoredSession.mockReturnValue(true)
    show()
    expect(screen.getByText('Loading your account…')).toBeTruthy()
  })

  it('stops waiting when the stored session turns out to be over', async () => {
    calls.hasStoredSession.mockReturnValue(true)
    show()
    useAuthStore.getState().setUserId(null)
    await waitFor(() => expect(screen.queryByText('Loading your account…')).toBeNull())
  })
})

it('goes to the deletion section when the address names it', async () => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function scrollIntoView() {
    scrolled.push(this.id)
  }
  window.location.hash = '#delete-account'
  signIn()
  show()
  await waitFor(() => expect(scrolled).toContain('delete-account'))
})

describe('picture', () => {
  it('saves the cropped picture and puts it in the account', async () => {
    const cropped = new Blob(['c'], { type: 'image/webp' })
    calls.prepareAvatar.mockResolvedValue(cropped)
    calls.uploadProfilePicture.mockResolvedValue('https://cdn/u1/1.webp')
    signIn()
    show()
    pickFile()

    await waitFor(() => expect(useAuthStore.getState().user?.image).toBe('https://cdn/u1/1.webp'))
    expect(calls.uploadProfilePicture.mock.calls[0]?.[0]).toBe(cropped)
  })

  it('refuses a file that is not a picture', async () => {
    calls.prepareAvatar.mockResolvedValue(null)
    signIn()
    show()
    pickFile()

    expect((await screen.findByRole('alert')).textContent).toContain('does not open as a picture')
    expect(calls.uploadProfilePicture).not.toHaveBeenCalled()
  })

  it('removes the picture', async () => {
    calls.removeProfilePicture.mockResolvedValue(undefined)
    signIn('DEFAULT', 'https://cdn/u1/1.webp')
    show()
    press('Remove')
    await waitFor(() => expect(useAuthStore.getState().user?.image).toBeNull())
  })
})

describe('username', () => {
  it('explains the rule instead of sending a bad one', () => {
    signIn()
    show()
    type('Username', 'fan 123')
    press('Save username')
    expect(screen.getByRole('alert').textContent).toContain('3 to 30')
    expect(calls.updateUsername).not.toHaveBeenCalled()
  })

  it('keeps the old one when the new one is taken', async () => {
    calls.updateUsername.mockRejectedValue(new DataError(USERNAME_TAKEN))
    signIn()
    show()
    type('Username', 'loonie')
    press('Save username')
    expect(await screen.findByText(USERNAME_TAKEN)).toBeTruthy()
    expect(useAuthStore.getState().user?.username).toBe('fan123')
  })

  it('saves a new one', async () => {
    calls.updateUsername.mockResolvedValue(undefined)
    signIn()
    show()
    type('Username', 'newfan')
    press('Save username')
    await waitFor(() => expect(useAuthStore.getState().user?.username).toBe('newfan'))
  })
})

describe('password', () => {
  const fill = (current: string, next: string, confirm = next) => {
    type('Current password', current)
    type('New password', next)
    type('Confirm new password', confirm)
    press('Change password')
  }

  it('checks the new password before sending', () => {
    signIn()
    show()
    fill('old-password', 'new-password', 'other-password')
    expect(screen.getByText('Passwords do not match')).toBeTruthy()
    fill('old-password', 'short')
    expect(screen.getByText('Password must be at least 8 characters')).toBeTruthy()
    expect(calls.changePassword).not.toHaveBeenCalled()
  })

  it('points at the current password when it is wrong', async () => {
    calls.changePassword.mockRejectedValue(new DataError(WRONG_CURRENT_PASSWORD))
    signIn()
    show()
    fill('bad-password', 'new-password')
    expect(await screen.findByText(WRONG_CURRENT_PASSWORD)).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByLabelText('Current password'))
  })

  it('clears the form once changed', async () => {
    calls.changePassword.mockResolvedValue(undefined)
    signIn()
    show()
    fill('old-password', 'new-password')
    await waitFor(() => expect((screen.getByLabelText('New password') as HTMLInputElement).value).toBe(''))
    expect(calls.changePassword.mock.calls[0]?.[0]).toEqual({
      emailAddress: 'fan@example.com',
      currentPassword: 'old-password',
      newPassword: 'new-password',
    })
  })

  it('shows no form to a Google account', () => {
    signIn('GOOGLE')
    show()
    expect(screen.getByText(/You sign in with Google/)).toBeTruthy()
    expect(screen.queryByLabelText('Current password')).toBeNull()
  })
})
