import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ACCOUNT_DELETE_STAFF, DataError, configureData, deleteAccount, isUsernameConfirmed } from '../index'

const invoke = vi.fn()
const signOut = vi.fn()

beforeEach(() => {
  invoke.mockReset()
  signOut.mockReset()
  signOut.mockResolvedValue({ error: null })
  configureData({
    getClient: () => ({ functions: { invoke }, auth: { signOut } }) as never,
  })
})

const refusal = (status: number, body: unknown) => ({
  message: 'Edge Function returned a non-2xx status code',
  context: new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
})

describe('isUsernameConfirmed', () => {
  it('matches only the exact username', () => {
    expect(isUsernameConfirmed('fan123', 'fan123')).toBe(true)
    expect(isUsernameConfirmed('Fan123', 'fan123')).toBe(false)
    expect(isUsernameConfirmed(' fan123', 'fan123')).toBe(false)
    expect(isUsernameConfirmed('fan12', 'fan123')).toBe(false)
  })

  it('never confirms an empty value', () => {
    expect(isUsernameConfirmed('', '')).toBe(false)
    expect(isUsernameConfirmed('', 'fan123')).toBe(false)
  })
})

describe('deleteAccount', () => {
  it('deletes the caller, then signs out on this device', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null })

    await deleteAccount('fan123')

    expect(invoke).toHaveBeenCalledWith('delete-account', { body: { username: 'fan123' } })
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' })
  })

  it('reports a staff refusal with its stable key and signs nothing out', async () => {
    invoke.mockResolvedValue({ data: null, error: refusal(403, { error: 'account_delete_staff' }) })

    const failure = deleteAccount('admin123')

    await expect(failure).rejects.toBeInstanceOf(DataError)
    await expect(failure).rejects.toThrow(ACCOUNT_DELETE_STAFF)
    expect(signOut).not.toHaveBeenCalled()
  })

  it('shows the function message when the username does not match', async () => {
    invoke.mockResolvedValue({
      data: null,
      error: refusal(400, { error: 'The username does not match your account.' }),
    })

    await expect(deleteAccount('nope')).rejects.toThrow('The username does not match your account.')
    expect(signOut).not.toHaveBeenCalled()
  })

  it('falls back to a generic message when the response has no body', async () => {
    invoke.mockResolvedValue({ data: null, error: { message: 'Failed to fetch', context: undefined } })

    await expect(deleteAccount('fan123')).rejects.toThrow('Could not delete your account. Please try again.')
  })
})
