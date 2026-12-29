// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  fetchWatchingForBlock,
  onAccountBlocked,
  takeBlockedSignInReturn,
} from '#/services/blocked-account'

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

const refusal = (message: string) => async () =>
  new Response(JSON.stringify({ code: '42501', message }), { status: 403 })

let session: object | null
const auth = {
  getSession: vi.fn(async () => ({ data: { session } })),
  signOut: vi.fn(async () => {
    session = null
    return { error: null }
  }),
}
const watchedFetch = fetchWatchingForBlock(() => auth as never)
const onBlocked = vi.fn()
let stop = () => {}

beforeEach(() => {
  session = {}
  vi.clearAllMocks()
  stop = onAccountBlocked(onBlocked)
})

afterEach(() => {
  stop()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('fetchWatchingForBlock', () => {
  it('signs out on this device once, however many requests are refused', async () => {
    vi.stubGlobal('fetch', refusal('account_blocked: this account has been blocked'))
    const [response] = await Promise.all([watchedFetch('/a'), watchedFetch('/b')])
    await settle()
    await watchedFetch('/c')
    await settle()

    expect(auth.signOut).toHaveBeenCalledTimes(1)
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(onBlocked).toHaveBeenCalledTimes(1)
    expect((await response.json()).code).toBe('42501')
  })

  it('leaves the session alone on any other refusal', async () => {
    vi.stubGlobal('fetch', refusal('permission denied for table battles'))
    await watchedFetch('/a')
    await settle()
    expect(auth.signOut).not.toHaveBeenCalled()
    expect(onBlocked).not.toHaveBeenCalled()
  })
})

describe('takeBlockedSignInReturn', () => {
  it('recognises a blocked account back from a provider and cleans the address', () => {
    const error = 'error=access_denied&error_code=user_banned&error_description=User+is+banned'
    window.history.replaceState(null, '', `/battles?page=2&${error}#${error}`)
    expect(takeBlockedSignInReturn()).toBe(true)
    expect(window.location.href).toMatch(/\/battles\?page=2$/)
    expect(takeBlockedSignInReturn()).toBe(false)
  })

  it('leaves any other address as it is', () => {
    window.history.replaceState(null, '', '/battles?error_code=other#lyrics')
    expect(takeBlockedSignInReturn()).toBe(false)
    expect(window.location.href).toMatch(/\/battles\?error_code=other#lyrics$/)
  })
})
