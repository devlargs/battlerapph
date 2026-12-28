// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'

const signUp = vi.hoisted(() => vi.fn())
const fetchOwnProfile = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  signUp,
  fetchOwnProfile,
}))

vi.mock('#/store/useToastArea', () => ({ notify: vi.fn() }))

import { useGetUserById } from './useGetUserById'
import { useRegister } from './useRegister'

afterEach(cleanup)

it('shows the chosen username when the profile loaded before it was saved', async () => {
  let stored = 'fan123'
  fetchOwnProfile.mockImplementation(async () => ({ username: stored }))
  signUp.mockImplementation(async () => {
    stored = 'chosen'
    return { usernameTaken: false }
  })
  const queryClient = new QueryClient()
  const onSuccess = vi.fn()
  const { result } = renderHook(
    () => ({ profile: useGetUserById('u1'), register: useRegister(onSuccess) }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    },
  )
  await waitFor(() => expect(result.current.profile.data?.username).toBe('fan123'))

  act(() =>
    result.current.register.mutate({
      emailAddress: 'fan@example.com',
      username: 'chosen',
      firstName: 'Fan',
      lastName: 'Test',
      password: 'password1',
    }),
  )

  await waitFor(() => expect(result.current.profile.data?.username).toBe('chosen'))
  expect(onSuccess).toHaveBeenCalledOnce()
})
