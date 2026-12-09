import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DataError, configureData, signInWithApple } from '../index'

const signInWithOAuth = vi.fn()

beforeEach(() => {
  signInWithOAuth.mockReset()
  configureData({
    getClient: () => ({ auth: { signInWithOAuth } }) as never,
  })
})

describe('signInWithApple', () => {
  it('starts the Apple OAuth flow and returns to the given page', async () => {
    signInWithOAuth.mockResolvedValue({ error: null })

    await signInWithApple('https://battlerapph.example/events')

    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'apple',
      options: { redirectTo: 'https://battlerapph.example/events' },
    })
  })

  it('throws a DataError with the provider message when the flow cannot start', async () => {
    signInWithOAuth.mockResolvedValue({ error: { message: 'provider is not enabled' } })

    await expect(signInWithApple('https://battlerapph.example/')).rejects.toBeInstanceOf(DataError)
    await expect(signInWithApple('https://battlerapph.example/')).rejects.toThrow('provider is not enabled')
  })

  it('falls back to a generic message when the error has none', async () => {
    signInWithOAuth.mockResolvedValue({ error: { message: '' } })

    await expect(signInWithApple('https://battlerapph.example/')).rejects.toThrow('Apple sign-in failed')
  })
})
