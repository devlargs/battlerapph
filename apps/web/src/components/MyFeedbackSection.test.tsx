// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { MyFeedbackItem } from '@battlerapph/data'
import { useAuthStore } from '#/store/useAuthStore'

const fetchMyFeedback = vi.hoisted(() => vi.fn())
const withdrawFeedback = vi.hoisted(() => vi.fn())
const suggestedPictureUrl = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  fetchMyFeedback,
  withdrawFeedback,
  suggestedPictureUrl,
}))

import MyFeedbackSection from './MyFeedbackSection'

const item = (overrides: Partial<MyFeedbackItem> = {}): MyFeedbackItem => ({
  id: 'fdb_1',
  page: 'verse',
  pageId: 'bat_1',
  field: null,
  status: 'pending',
  content: '',
  createdAt: '2026-12-20T00:00:00Z',
  updatedAt: '2026-12-20T00:00:00Z',
  target: { name: 'Loonie vs Abra', slug: 'loonie-vs-abra' },
  lineCorrection: { original: 'old line', suggested: 'new line', lineAnchor: 'line-l1' },
  ...overrides,
})

const signIn = () =>
  useAuthStore.setState({
    userId: 'u1',
    user: {
      _id: 'u1',
      firstName: 'Fan',
      lastName: 'One',
      emailAddress: 'fan@example.com',
      username: 'fan123',
      role: 'USER',
      signedInVia: 'DEFAULT',
      hideResults: false,
      showFeedback: false,
    },
  })

beforeEach(() => {
  fetchMyFeedback.mockReset()
  withdrawFeedback.mockReset()
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ userId: null, user: null })
})

describe('MyFeedbackSection', () => {
  it('renders nothing when signed out', () => {
    const { container } = render(<MyFeedbackSection />)
    expect(container.innerHTML).toBe('')
    expect(fetchMyFeedback).not.toHaveBeenCalled()
  })

  it('shows a line correction with its status and a link to the line', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({ items: [item()], totalCount: 1 })
    render(<MyFeedbackSection />)
    const link = await screen.findByRole('link', { name: 'Loonie vs Abra' })
    expect(link.getAttribute('href')).toBe('/battles/loonie-vs-abra#line-l1')
    expect(screen.getByText('old line')).toBeTruthy()
    expect(screen.getByText('new line')).toBeTruthy()
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(1)
  })

  it('shows the picture of an avatar suggestion', async () => {
    signIn()
    suggestedPictureUrl.mockResolvedValue('https://signed.example/a.webp')
    fetchMyFeedback.mockResolvedValue({
      items: [
        item({
          page: 'emcee',
          field: 'image',
          content: 'emcee/a.webp',
          target: { name: 'Loonie', slug: 'loonie' },
          lineCorrection: null,
        }),
      ],
      totalCount: 1,
    })
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MyFeedbackSection />
      </QueryClientProvider>,
    )
    const picture = await screen.findByAltText('Picture you suggested for Loonie')
    expect(picture.getAttribute('src')).toBe('https://signed.example/a.webp')
    expect(screen.getByText('Emcee · Avatar')).toBeTruthy()
    expect(screen.queryByText('emcee/a.webp')).toBeNull()
  })

  it('labels a battle history correction and links to its emcee', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({
      items: [
        item({
          page: 'emcee',
          field: 'facts',
          content: 'A missing battle: vs Abra',
          target: { name: 'Loonie', slug: 'loonie' },
          lineCorrection: null,
        }),
      ],
      totalCount: 1,
    })
    render(<MyFeedbackSection />)
    expect(await screen.findByText('Emcee · Battle history')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Loonie' }).getAttribute('href')).toBe('/emcees/loonie')
  })

  it('says when the target is gone and offers no withdraw for reviewed items', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({
      items: [item({ status: 'rejected', target: null })],
      totalCount: 1,
    })
    render(<MyFeedbackSection />)
    expect(await screen.findByText('No longer on the site')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Withdraw' })).toBeNull()
  })

  it('withdraws a pending item after confirming', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({ items: [item()], totalCount: 1 })
    withdrawFeedback.mockResolvedValue({ ok: true, status: 'withdrawn', updatedAt: '2026-12-25T00:00:00Z' })
    render(<MyFeedbackSection />)
    fireEvent.click(await screen.findByRole('button', { name: 'Withdraw' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, withdraw' }))
    await waitFor(() => expect(withdrawFeedback).toHaveBeenCalledWith('fdb_1'))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Withdraw' })).toBeNull())
  })

  it('explains a refused withdraw', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({ items: [item()], totalCount: 1 })
    withdrawFeedback.mockResolvedValue({ ok: false, reason: 'network_error' })
    render(<MyFeedbackSection />)
    fireEvent.click(await screen.findByRole('button', { name: 'Withdraw' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, withdraw' }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/Could not withdraw/)
  })

  it('shows the empty state and the error state with retry', async () => {
    signIn()
    fetchMyFeedback.mockRejectedValueOnce(new Error('down'))
    render(<MyFeedbackSection />)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Could not load/)
    fetchMyFeedback.mockResolvedValue({ items: [], totalCount: 0 })
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText(/You have not sent any corrections yet/)).toBeTruthy()
  })

  it('pages through a long history 20 at a time', async () => {
    signIn()
    fetchMyFeedback.mockImplementation(async ({ offset = 0 }: { offset?: number }) => ({
      items: [item({ id: `fdb_${offset}`, target: { name: `Battle ${offset}`, slug: `b-${offset}` } })],
      totalCount: 45,
    }))
    render(<MyFeedbackSection />)
    expect(await screen.findByText('Battle 0')).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Pagination' }).querySelector('[aria-current="page"]')?.textContent).toBe('Page 1')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Battle 20')).toBeTruthy()
    expect(fetchMyFeedback).toHaveBeenLastCalledWith({ status: null, offset: 20 })
    expect(screen.getByRole('navigation', { name: 'Pagination' }).querySelector('[aria-current="page"]')?.textContent).toBe('Page 2')
    expect(screen.getByRole('button', { name: 'Prev' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy()
  })

  it('shows no pagination when everything fits on one page', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({ items: [item()], totalCount: 20 })
    render(<MyFeedbackSection />)
    await screen.findByRole('link', { name: 'Loonie vs Abra' })
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
  })

  it('goes back to page 1 when the filter changes', async () => {
    signIn()
    fetchMyFeedback.mockResolvedValue({ items: [item()], totalCount: 45 })
    render(<MyFeedbackSection />)
    fireEvent.click(await screen.findByRole('button', { name: 'Next' }))
    await waitFor(() => expect(fetchMyFeedback).toHaveBeenLastCalledWith({ status: null, offset: 20 }))
    fireEvent.click(screen.getByRole('button', { name: 'Approved' }))
    await waitFor(() => expect(fetchMyFeedback).toHaveBeenLastCalledWith({ status: 'approved', offset: 0 }))
  })

  it('steps back a page when the last one empties', async () => {
    signIn()
    fetchMyFeedback.mockImplementation(async ({ offset = 0 }: { offset?: number }) =>
      offset >= 20 ? { items: [], totalCount: 20 } : { items: [item({ id: `fdb_${offset}` })], totalCount: offset === 0 ? 20 : 21 },
    )
    fetchMyFeedback.mockResolvedValueOnce({ items: [item()], totalCount: 21 })
    render(<MyFeedbackSection />)
    fireEvent.click(await screen.findByRole('button', { name: 'Next' }))
    await waitFor(() => expect(fetchMyFeedback).toHaveBeenLastCalledWith({ status: null, offset: 0 }))
    await waitFor(() => expect(screen.queryByRole('navigation', { name: 'Pagination' })).toBeNull())
  })
})
