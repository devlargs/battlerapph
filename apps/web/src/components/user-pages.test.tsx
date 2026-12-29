// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { MyFeedbackItem, SignedInUser, UserAnnotations, UserFeedback } from '@battlerapph/data'
import { useAuthStore } from '#/store/useAuthStore'

const rpcs = vi.hoisted(() => ({ fetchLastUpdatedBy: vi.fn(), updateShowFeedback: vi.fn() }))
const showError = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  updateShowFeedback: rpcs.updateShowFeedback,
  contributionVotesQueryOptions: (ids: string[]) => ({
    queryKey: ['contribution-votes', ids],
    queryFn: () => Object.fromEntries(ids.map((id) => [id, { likes: 4, dislikes: 0, mine: 0 }])),
  }),
  lastUpdatedByQueryOptions: (id: string) => ({
    queryKey: ['last-updated-by', id],
    queryFn: () => rpcs.fetchLastUpdatedBy(id),
  }),
}))
vi.mock('#/config/supabase', () => ({ isSupabaseConfigured: () => true }))
vi.mock('#/hooks/useToast', () => ({ useToast: () => ({ showError }) }))
vi.mock('@tanstack/react-router', () => ({
  Link: ({
    to,
    params,
    search,
    children,
  }: {
    to: string
    params?: { username: string }
    search?: { page: number; annotations: number }
    children: ReactNode
  }) => (
    <a
      href={params ? to.replace('$username', params.username) : to}
      data-search={search ? `${search.page}/${search.annotations}` : undefined}
    >
      {children}
    </a>
  ),
}))

import PrivacySection from './PrivacySection'
import UserPage from './UserPage'
import { LastUpdatedBy } from './ui/LastUpdatedBy'

const item: MyFeedbackItem = {
  id: 'fdb_1',
  page: 'emcee',
  pageId: 'emc_1',
  field: 'image',
  status: 'approved',
  content: '',
  createdAt: '2026-12-20T00:00:00Z',
  updatedAt: '2026-12-20T00:00:00Z',
  target: { name: 'Loonie', slug: 'loonie' },
  lineCorrection: null,
}

const shared: UserFeedback = {
  username: 'Fan123',
  isPublic: true,
  image: null,
  firstName: null,
  lastName: null,
  props: -12,
  items: [item],
  totalCount: 45,
  approvedCount: 7,
  rejectedCount: 3,
}

const annotations: UserAnnotations = {
  items: [
    {
      id: 'ann_1',
      lineId: 9,
      lineUid: 'l9',
      lineText: 'Apoy sa kanto',
      start: 0,
      end: 4,
      body: 'Fire, meaning a hot verse',
      createdAt: '2026-12-21T00:00:00Z',
      battle: { name: 'Loonie vs Abra', slug: 'loonie-vs-abra' },
    },
  ],
  totalCount: 21,
}
const firstPage = { page: 1, annotations: 1 }

const account: SignedInUser = {
  _id: 'u1',
  firstName: 'Fan',
  lastName: 'One',
  emailAddress: 'fan@example.com',
  username: 'Fan123',
  role: 'user',
  signedInVia: 'DEFAULT',
  hideResults: false,
  showFeedback: false,
}

const show = (children: ReactNode) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {children}
    </QueryClientProvider>,
  )

beforeEach(() => {
  rpcs.fetchLastUpdatedBy.mockReset()
  rpcs.updateShowFeedback.mockReset()
  showError.mockReset()
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ userId: null, user: null })
})

describe('UserPage', () => {
  it('lists shared feedback with its counts and pages, without the suggested picture', () => {
    const { container } = show(<UserPage user={shared} annotations={annotations} search={firstPage} onVoted={vi.fn()} />)
    const heading = screen.getByRole('heading', { level: 1, name: 'Fan123' })
    expect(heading.classList.contains('normal-case')).toBe(true)
    expect(heading.classList.contains('uppercase')).toBe(false)
    expect(screen.getByRole('link', { name: 'Loonie' }).getAttribute('href')).toBe('/emcees/loonie')
    expect(screen.getByText('Suggested a new picture.')).toBeTruthy()
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('45')).toBeTruthy()
    expect(screen.getByText('7')).toBeTruthy()
    expect(screen.getByText('Rejected').nextElementSibling?.textContent).toBe('3')
  })

  it('shows props and the annotated phrase, linked to its line, with likes on both lists', async () => {
    show(<UserPage user={shared} annotations={annotations} search={firstPage} onVoted={vi.fn()} />)
    expect(screen.getByText('Props').nextElementSibling?.textContent).toBe('−12')
    expect(screen.getByRole('link', { name: 'Loonie vs Abra' }).getAttribute('href')).toBe('/battles/loonie-vs-abra#line-l9')
    const mark = screen.getByText('Apoy')
    expect([mark.tagName, mark.parentElement?.textContent]).toEqual(['MARK', 'Apoy sa kanto'])
    expect(screen.getByText('Fire, meaning a hot verse')).toBeTruthy()
    expect(await screen.findAllByRole('button', { name: 'Like, 4 likes' })).toHaveLength(2)
  })

  it('shows the picture, or initials from the names, or the username', () => {
    const { container, unmount } = show(
      <UserPage user={{ ...shared, image: 'https://cdn.example.com/u.webp' }} annotations={annotations} search={firstPage} onVoted={vi.fn()} />,
    )
    expect(container.querySelector('header img')?.getAttribute('src')).toContain('u.webp')
    unmount()
    const named = show(
      <UserPage user={{ ...shared, firstName: 'ralph', lastName: 'Largo' }} annotations={annotations} search={firstPage} onVoted={vi.fn()} />,
    )
    expect(named.container.querySelector('header [aria-hidden="true"]')?.textContent).toBe('RL')
    named.unmount()
    const bare = show(<UserPage user={shared} annotations={annotations} search={firstPage} onVoted={vi.fn()} />)
    expect(bare.container.querySelector('header [aria-hidden="true"]')?.textContent).toBe('F')
  })

  it('pages each list without moving the other', () => {
    show(<UserPage user={shared} annotations={annotations} search={{ page: 2, annotations: 1 }} onVoted={vi.fn()} />)
    const next = screen.getAllByRole('link', { name: 'Next' }).map((link) => link.dataset.search)
    expect(next).toEqual(['2/2', '3/1'])
  })

  it('says a private page is private, and points only its owner to the setting', () => {
    const hidden = { ...shared, isPublic: false, items: [], totalCount: 0, approvedCount: 0, rejectedCount: 0 }
    const { unmount } = show(<UserPage user={hidden} annotations={annotations} search={firstPage} onVoted={vi.fn()} />)
    expect(screen.getByText('Fan123 keeps their feedback private.')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Privacy settings' })).toBeNull()
    expect(screen.getByText('Fire, meaning a hot verse')).toBeTruthy()
    unmount()
    useAuthStore.setState({ userId: 'u1', user: account })
    show(<UserPage user={hidden} annotations={annotations} search={firstPage} onVoted={vi.fn()} />)
    expect(screen.getByRole('link', { name: 'Privacy settings' }).getAttribute('href')).toBe('/account/preferences')
  })
})

describe('LastUpdatedBy', () => {
  it('links the username to its page', async () => {
    rpcs.fetchLastUpdatedBy.mockResolvedValue('Fan123')
    show(<LastUpdatedBy recordId="emc_1" />)
    const link = await screen.findByRole('link', { name: 'Fan123' })
    expect(link.getAttribute('href')).toBe('/user/fan123')
    expect(link.parentElement?.textContent).toContain('Last updated by:')
  })

  it('shows nothing when nobody is credited', async () => {
    rpcs.fetchLastUpdatedBy.mockResolvedValue(null)
    const { container } = show(<LastUpdatedBy recordId="emc_1" />)
    await waitFor(() => expect(rpcs.fetchLastUpdatedBy).toHaveBeenCalled())
    expect(container.textContent).toBe('')
  })
})

describe('PrivacySection', () => {
  const isOn = () => screen.getByRole('switch').getAttribute('aria-checked') === 'true'

  it('is hidden from signed-out visitors', () => {
    expect(show(<PrivacySection />).container.textContent).toBe('')
  })

  it('starts off and saves when turned on', async () => {
    useAuthStore.setState({ userId: 'u1', user: account })
    rpcs.updateShowFeedback.mockResolvedValue(undefined)
    show(<PrivacySection />)
    expect(isOn()).toBe(false)
    fireEvent.click(screen.getByRole('switch'))
    await waitFor(() => expect(rpcs.updateShowFeedback.mock.calls[0]?.[0]).toBe(true))
    expect(isOn()).toBe(true)
    expect(screen.getByRole('link', { name: 'Fan123' }).getAttribute('href')).toBe('/user/fan123')
  })

  it('goes back and says so when saving fails', async () => {
    useAuthStore.setState({ userId: 'u1', user: account })
    rpcs.updateShowFeedback.mockRejectedValue(new Error('down'))
    show(<PrivacySection />)
    fireEvent.click(screen.getByRole('switch'))
    await waitFor(() => expect(showError).toHaveBeenCalled())
    expect(isOn()).toBe(false)
  })
})
