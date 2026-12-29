// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ACCOUNT_DELETE_STAFF, DataError } from '@battlerapph/data'
import { useAuthStore } from '#/store/useAuthStore'

const deleteAccount = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  deleteAccount,
}))

import DeleteAccountSection, {
  ACCOUNT_DELETED_MESSAGE,
  STAFF_DELETE_MESSAGE,
} from './DeleteAccountSection'

const signIn = (role: string) =>
  useAuthStore.setState({
    userId: 'u1',
    user: {
      _id: 'u1',
      firstName: 'Fan',
      lastName: 'One',
      emailAddress: 'fan@example.com',
      username: 'fan123',
      role,
      signedInVia: 'DEFAULT',
      hideResults: false,
      showFeedback: false,
    },
  })

const confirmButton = () => screen.getByRole('button', { name: 'Delete account' }) as HTMLButtonElement
const openForm = () => fireEvent.click(confirmButton())
const typeInto = (text: string) => fireEvent.change(screen.getByLabelText(/Type/), { target: { value: text } })

beforeEach(() => {
  deleteAccount.mockReset()
})

afterEach(() => {
  cleanup()
  useAuthStore.getState().reset()
})

describe('DeleteAccountSection', () => {
  it('shows only a button until it is pressed', () => {
    signIn('user')
    render(<DeleteAccountSection />)

    expect(screen.queryByText('This cannot be undone')).toBeNull()
    expect(screen.queryByLabelText(/Type/)).toBeNull()

    openForm()

    expect(screen.getByText('This cannot be undone')).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByLabelText(/Type/))
    expect(confirmButton().disabled).toBe(true)
    expect(deleteAccount).not.toHaveBeenCalled()
  })

  it('closes on cancel and forgets what was typed', () => {
    signIn('user')
    render(<DeleteAccountSection />)

    openForm()
    typeInto('fan123')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByText('This cannot be undone')).toBeNull()
    expect(document.activeElement).toBe(confirmButton())
    expect(deleteAccount).not.toHaveBeenCalled()

    openForm()
    expect((screen.getByLabelText(/Type/) as HTMLInputElement).value).toBe('')
  })

  it('cannot be cancelled while the deletion is running', () => {
    signIn('user')
    deleteAccount.mockReturnValue(new Promise(() => {}))
    render(<DeleteAccountSection />)

    openForm()
    typeInto('fan123')
    fireEvent.click(confirmButton())

    expect((screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('stays disabled until the username is typed exactly', () => {
    signIn('user')
    render(<DeleteAccountSection />)

    openForm()
    expect(confirmButton().disabled).toBe(true)
    typeInto('Fan123')
    expect(confirmButton().disabled).toBe(true)
    typeInto('fan123')
    expect(confirmButton().disabled).toBe(false)
  })

  it('tells signed-out visitors how to delete an account, without a form', () => {
    const { container } = render(<DeleteAccountSection />)

    expect(container.querySelector('#delete-account')).toBeTruthy()
    expect(screen.getByText('To delete your Battle Rap PH account and its data:')).toBeTruthy()
    expect(screen.getByText('Deleted:')).toBeTruthy()
    expect(screen.getByText('Kept:')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Log in' })).toBeTruthy()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('tells staff to ask a superadmin when the server refuses', async () => {
    signIn('admin')
    deleteAccount.mockRejectedValue(new DataError(ACCOUNT_DELETE_STAFF))
    render(<DeleteAccountSection />)

    openForm()
    typeInto('fan123')
    fireEvent.click(confirmButton())

    expect(await screen.findByText(STAFF_DELETE_MESSAGE)).toBeTruthy()
    expect(deleteAccount).toHaveBeenCalledWith('fan123')
  })

  it('confirms the deletion and clears the signed-in user', async () => {
    signIn('user')
    deleteAccount.mockResolvedValue(undefined)
    render(<DeleteAccountSection />)

    openForm()
    typeInto('fan123')
    fireEvent.click(confirmButton())

    expect(await screen.findByText(ACCOUNT_DELETED_MESSAGE)).toBeTruthy()
    await waitFor(() => expect(useAuthStore.getState().user).toBeNull())
  })
})
