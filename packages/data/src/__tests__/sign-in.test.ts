import { beforeEach, describe, expect, it, vi } from 'vitest'

import { configureData, signInWithPassword } from '../index'

const auth = { signInWithPassword: vi.fn() }

beforeEach(() => {
  auth.signInWithPassword.mockReset()
  configureData({ getClient: () => ({ auth }) as never })
})

describe('signInWithPassword', () => {
  it('says when the account is blocked', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: 'user_banned', message: 'User is banned' } })
    await expect(signInWithPassword({ emailAddress: 'a@b.co', password: 'x' })).rejects.toThrow(
      'This account has been blocked.',
    )
  })

  it("keeps the server's reason otherwise", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials', message: 'Invalid login credentials' } })
    await expect(signInWithPassword({ emailAddress: 'a@b.co', password: 'x' })).rejects.toThrow('Invalid login credentials')
  })
})
