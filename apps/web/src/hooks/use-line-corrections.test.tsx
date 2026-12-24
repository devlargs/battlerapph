// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { LyricLine } from '@battlerapph/data'
import { useAuthPrompt } from '#/store/useAuthPrompt'

const submitLineCorrection = vi.hoisted(() => vi.fn())
const getRecaptchaToken = vi.hoisted(() => vi.fn())
const notify = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitLineCorrection,
}))

vi.mock('#/services/recaptcha', () => ({ getRecaptchaToken }))

vi.mock('#/store/useToastArea', () => ({ notify }))

import { useLineCorrections } from './use-line-corrections'

const line = { id: 7, text: 'Labang daw siya', timestamp: 312 } as LyricLine
const otherLine = { id: 8, text: 'Sa akin', timestamp: 316 } as LyricLine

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
  useAuthPrompt.setState({ isOpen: false })
})

afterEach(cleanup)

describe('useLineCorrections', () => {
  it('shows the line as sending until the server accepts it, then pending', async () => {
    const answer = deferred<string>()
    submitLineCorrection.mockReturnValue(answer.promise)
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))

    expect(result.current.statusOf(7)).toBe('sending')
    expect(result.current.statusOf(8)).toBeNull()

    await act(async () => answer.resolve('ok'))

    expect(result.current.statusOf(7)).toBe('pending')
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
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))
    act(() => result.current.send(otherLine, 'Sa kanya'))

    await waitFor(() => expect(result.current.statusOf(8)).toBe('pending'))
    expect(result.current.statusOf(7)).toBe('sending')
  })

  it('does not send the same line twice while it is sending', async () => {
    submitLineCorrection.mockReturnValue(deferred<string>().promise)
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))
    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(submitLineCorrection).toHaveBeenCalledTimes(1))
  })

  it('keeps the draft, marks the line failed and says why when the send fails', async () => {
    submitLineCorrection.mockResolvedValue('rate_limited')
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(result.current.statusOf(7)).toBe('failed'))
    expect(result.current.draftFor(7)).toEqual({
      suggested: 'Lamang daw siya',
      failure: 'rate_limited',
    })
    expect(notify).toHaveBeenCalledWith('error', 'Too many messages. Please try again later.')
  })

  it('turns a failed line into pending when the draft is sent again', async () => {
    submitLineCorrection.mockResolvedValueOnce('network_error').mockResolvedValueOnce('ok')
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))
    await waitFor(() => expect(result.current.statusOf(7)).toBe('failed'))

    act(() => result.current.send(line, 'Lamang daw siya'))
    await waitFor(() => expect(result.current.statusOf(7)).toBe('pending'))
    expect(result.current.draftFor(7)).toBeNull()
  })

  it('marks a line the user already corrected as pending and says so', async () => {
    submitLineCorrection.mockResolvedValue('duplicate')
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(result.current.statusOf(7)).toBe('pending'))
    expect(notify).toHaveBeenCalledWith(
      'warning',
      'You already sent a correction for this line. It is waiting for review.',
    )
  })

  it('opens sign-in when the server says the user is signed out', async () => {
    submitLineCorrection.mockResolvedValue('unauthorized')
    const { result } = renderHook(() => useLineCorrections('btl_1'))

    act(() => result.current.send(line, 'Lamang daw siya'))

    await waitFor(() => expect(useAuthPrompt.getState().isOpen).toBe(true))
    expect(result.current.draftFor(7)?.suggested).toBe('Lamang daw siya')
  })
})
