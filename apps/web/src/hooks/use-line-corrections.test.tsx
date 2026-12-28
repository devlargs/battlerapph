// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook as renderBareHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import type { LyricLine } from '@battlerapph/data'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitLineCorrection = vi.hoisted(() => vi.fn())
const fetchMyPendingLineCorrections = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())
const notify = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitLineCorrection,
  myPendingLineCorrectionsQueryOptions: (battleId: string, userId: string | null) => ({
    queryKey: ['my-pending-line-corrections', battleId, userId],
    queryFn: () => fetchMyPendingLineCorrections(battleId, userId),
    enabled: userId !== null,
  }),
}))

vi.mock('#/services/recaptcha', () => ({ getRecaptchaToken }))

vi.mock('#/store/useToastArea', () => ({ notify }))

import { useLineCorrections } from './use-line-corrections'

const line = { id: 7, text: 'Labang daw siya', timestamp: 312 } as LyricLine
const otherLine = { id: 8, text: 'Sa akin', timestamp: 316 } as LyricLine

const transcript = [line, otherLine]

let queryClient: QueryClient

function renderHook<T>(hook: () => T) {
  return renderBareHook(hook, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  })
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

beforeEach(() => {
  submitLineCorrection.mockReset()
  notify.mockReset()
  getRecaptchaToken.mockReset().mockResolvedValue('token')
  fetchMyPendingLineCorrections.mockReset().mockResolvedValue([])
  useAuthPrompt.setState({ isOpen: false })
  useAuthStore.setState({ userId: null, user: null })
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
})

afterEach(cleanup)

describe('useLineCorrections', () => {
  it('shows the line as pending before the server answers', async () => {
    const answer = deferred<string>()
    submitLineCorrection.mockReturnValue(answer.promise)
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))

    const shown = { status: 'pending', suggested: 'Lamang daw siya' }
    expect(result.current.correctionOf(7)).toEqual(shown)
    expect(result.current.correctionOf(8)).toBeNull()

    await act(async () => answer.resolve('ok'))

    expect(result.current.correctionOf(7)).toEqual(shown)
    expect(notify).not.toHaveBeenCalled()
    expect(submitLineCorrection).toHaveBeenCalledWith({
      battleId: 'btl_1',
      line,
      suggested: 'Lamang daw siya',
      recaptchaToken: 'token',
    })
  })

  it('sends a second line while the first is still on its way', async () => {
    const first = deferred<string>()
    submitLineCorrection.mockReturnValueOnce(first.promise).mockResolvedValueOnce('ok')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))
    act(() => result.current.send(otherLine, 'Sa kanya'))

    await waitFor(() => expect(submitLineCorrection).toHaveBeenCalledTimes(2))
    expect(result.current.correctionOf(7)?.status).toBe('pending')
    expect(result.current.correctionOf(8)?.status).toBe('pending')
  })

  it('does not send the same line twice while it is on its way', async () => {
    submitLineCorrection.mockReturnValue(deferred<string>().promise)
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))
    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(submitLineCorrection).toHaveBeenCalledTimes(1))
  })

  it('keeps the draft, marks the line failed and says why when the send fails', async () => {
    submitLineCorrection.mockResolvedValue('rate_limited')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(result.current.correctionOf(7)?.status).toBe('failed'))
    expect(result.current.draftFor(7)).toEqual({
      suggested: 'Lamang daw siya',
      failure: 'rate_limited',
    })
    expect(notify).toHaveBeenCalledWith('error', 'Too many messages. Please try again later.')
  })

  it('turns a failed line into pending when the draft is sent again', async () => {
    submitLineCorrection.mockResolvedValueOnce('network_error').mockResolvedValueOnce('ok')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))
    await waitFor(() => expect(result.current.correctionOf(7)?.status).toBe('failed'))

    act(() => result.current.send(line, 'Lamang daw siya'))
    await waitFor(() => expect(result.current.correctionOf(7)?.status).toBe('pending'))
    expect(result.current.draftFor(7)).toBeNull()
  })

  it('marks a line the user already corrected as pending and says so', async () => {
    submitLineCorrection.mockResolvedValue('duplicate')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'warning',
        'You already sent a correction for this line. It is waiting for review.',
      ),
    )
    expect(result.current.correctionOf(7)?.status).toBe('pending')
  })

  it('shows the text already waiting, not the refused one, for a duplicate', async () => {
    useAuthStore.setState({ userId: 'user-1' })
    submitLineCorrection.mockResolvedValue('duplicate')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))
    await waitFor(() => expect(fetchMyPendingLineCorrections).toHaveBeenCalledTimes(1))
    fetchMyPendingLineCorrections.mockResolvedValue([
      { lineId: 7, lineUid: null, suggested: 'Lamang na siya' },
    ])

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() =>
      expect(result.current.correctionOf(7)).toEqual({
        status: 'pending',
        suggested: 'Lamang na siya',
      }),
    )
  })

  it('keeps unsent text per line until it is dropped or sent', async () => {
    submitLineCorrection.mockResolvedValue('ok')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    result.current.keepUnsent(7, 'Lamang')
    result.current.keepUnsent(8, 'Sa kanya')
    expect(result.current.unsentFor(7)).toBe('Lamang')

    result.current.keepUnsent(8, null)
    expect(result.current.unsentFor(8)).toBeNull()

    act(() => result.current.send(line, 'Lamang'))
    expect(result.current.unsentFor(7)).toBeNull()
    await waitFor(() => expect(result.current.correctionOf(7)?.status).toBe('pending'))
  })

  it('opens sign-in when the server says the user is signed out', async () => {
    submitLineCorrection.mockResolvedValue('unauthorized')
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(useAuthPrompt.getState().isOpen).toBe(true))
    expect(result.current.draftFor(7)?.suggested).toBe('Lamang daw siya')
  })

  it('marks the lines the signed-in user already has a correction waiting on', async () => {
    useAuthStore.setState({ userId: 'user-1' })
    const lines = [
      { id: 3, uid: 'aa' },
      { id: 4, uid: 'bb' },
      { id: 5, uid: null },
    ]
    fetchMyPendingLineCorrections.mockResolvedValue([
      { lineId: 3, lineUid: 'bb', suggested: 'Ikaw' },
      { lineId: 5, lineUid: null, suggested: 'Ako' },
    ])
    const { result } = renderHook(() => useLineCorrections('btl_1', lines))

    await waitFor(() => expect(result.current.correctionOf(4)?.status).toBe('pending'))
    expect(result.current.correctionOf(4)?.suggested).toBe('Ikaw')
    expect(result.current.correctionOf(5)).toEqual({ status: 'pending', suggested: 'Ako' })
    expect(result.current.correctionOf(3)).toBeNull()
    expect(fetchMyPendingLineCorrections).toHaveBeenCalledWith('btl_1', 'user-1')
  })

  it('asks for nothing when signed out', () => {
    const { result } = renderHook(() => useLineCorrections('btl_1', transcript))

    expect(result.current.correctionOf(7)).toBeNull()
    expect(fetchMyPendingLineCorrections).not.toHaveBeenCalled()
  })

  it('keeps a sent line pending for the next panel that opens the battle', async () => {
    useAuthStore.setState({ userId: 'user-1' })
    submitLineCorrection.mockResolvedValue('ok')
    const first = renderHook(() => useLineCorrections('btl_1', transcript))
    await waitFor(() => expect(fetchMyPendingLineCorrections).toHaveBeenCalledTimes(1))

    act(() => first.result.current.send(line, 'Lamang daw siya'))
    await waitFor(() =>
      expect(queryClient.getQueryData(['my-pending-line-corrections', 'btl_1', 'user-1'])).toHaveLength(1),
    )
    first.unmount()

    const second = renderHook(() => useLineCorrections('btl_1', transcript))
    expect(second.result.current.correctionOf(7)).toEqual({
      status: 'pending',
      suggested: 'Lamang daw siya',
    })
    expect(second.result.current.correctionOf(8)).toBeNull()
  })
})
