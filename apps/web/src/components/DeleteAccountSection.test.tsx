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
    },
  })

const confirmButton = () => screen.getByRole('button', { name: 'Delete account' }) as HTMLButtonElement
const typeInto = (text: string) => fireEvent.change(screen.getByLabelText(/Type/), { target: { value: text } })

beforeEach(() => {
  deleteAccount.mockReset()
})

afterEach(() => {
  cleanup()
  useAuthStore.getState().reset()
})

describe('DeleteAccountSection', () => {
  it('stays disabled until the username is typed exactly', () => {
    signIn('user')
    render(<DeleteAccountSection />)

    expect(confirmButton().disabled).toBe(true)
    typeInto('Fan123')
    expect(confirmButton().disabled).toBe(true)
    typeInto('fan123')
    expect(confirmButton().disabled).toBe(false)
  })

  it('shows nothing to signed-out visitors', () => {
    const { container } = render(<DeleteAccountSection />)

    expect(container.innerHTML).toBe('')
  })

  it('tells staff to ask a superadmin when the server refuses', async () => {
    signIn('admin')
    deleteAccount.mockRejectedValue(new DataError(ACCOUNT_DELETE_STAFF))
    render(<DeleteAccountSection />)

    typeInto('fan123')
    fireEvent.click(confirmButton())

    expect(await screen.findByText(STAFF_DELETE_MESSAGE)).toBeTruthy()
    expect(deleteAccount).toHaveBeenCalledWith('fan123')
  })

  it('confirms the deletion and clears the signed-in user', async () => {
    signIn('user')
    deleteAccount.mockResolvedValue(undefined)
    render(<DeleteAccountSection />)

    typeInto('fan123')
    fireEvent.click(confirmButton())

    expect(await screen.findByText(ACCOUNT_DELETED_MESSAGE)).toBeTruthy()
    await waitFor(() => expect(useAuthStore.getState().user).toBeNull())
  })
})
