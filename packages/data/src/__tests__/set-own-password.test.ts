import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DataError, configureData, setOwnPassword } from '../index'

const updateUser = vi.fn()

beforeEach(() => {
  updateUser.mockReset()
  configureData({ getClient: () => ({ auth: { updateUser } }) as never })
})

describe('setOwnPassword', () => {
  it('sends only the password, as typed', async () => {
    updateUser.mockResolvedValue({ data: {}, error: null })

    await setOwnPassword(' new password ')

    expect(updateUser).toHaveBeenCalledExactlyOnceWith({ password: ' new password ' })
  })

  it("passes on the auth service's reason", async () => {
    updateUser.mockResolvedValue({ data: {}, error: { message: 'New password should be different' } })

    await expect(setOwnPassword('same-password')).rejects.toEqual(
      new DataError('New password should be different'),
    )
  })
})
