// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ContributionVotes, DataError } from '@battlerapph/data'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const api = vi.hoisted(() => ({ fetch: vi.fn(), set: vi.fn() }))
const showError = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  setContributionVote: api.set,
  contributionVotesQueryOptions: (ids: string[], userId: string | null) => ({
    queryKey: ['contribution-votes', userId, ids],
    queryFn: () => api.fetch(ids),
  }),
}))
vi.mock('#/config/supabase', () => ({ isSupabaseConfigured: () => true }))
vi.mock('#/hooks/useToast', () => ({ useToast: () => ({ showError }) }))

import { LineAnnotationsPanel } from '#/components/watch-sidebar/LineAnnotationsPanel'
import { useContributionVotes } from '#/hooks/use-contribution-votes'
import { VoteButtons } from './VoteButtons'

const onSaved = vi.fn()
const onClose = vi.fn()

function Sample({ isOwn = false }: { isOwn?: boolean }) {
  const voting = useContributionVotes(['ann_1'], { onSaved })
  return <VoteButtons id="ann_1" subject="annotation" isOwn={isOwn} voting={voting} />
}

const show = (children: React.ReactNode) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      {children}
    </QueryClientProvider>,
  )

const tallies = (mine: 1 | -1 | 0 = 0): ContributionVotes => ({ ann_1: { likes: 2, dislikes: 1, mine } })

beforeEach(() => {
  vi.clearAllMocks()
  api.fetch.mockResolvedValue(tallies())
  useAuthStore.setState({ userId: 'u1' })
})

afterEach(() => {
  cleanup()
  useAuthStore.setState({ userId: null })
  useAuthPrompt.setState({ isOpen: false })
})

describe('VoteButtons', () => {
  it('likes at once and keeps the stored counts', async () => {
    let finish: (tally: ContributionVotes[string]) => void = () => {}
    api.set.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    show(<Sample />)
    fireEvent.click(await screen.findByRole('button', { name: 'Like, 2 likes' }))
    const liked = await screen.findByRole('button', { name: 'Like, 3 likes' })
    expect(liked.getAttribute('aria-pressed')).toBe('true')
    expect(api.set).toHaveBeenCalledWith('ann_1', 1)
    expect(onSaved).not.toHaveBeenCalled()
    finish({ likes: 7, dislikes: 1, mine: 1 })
    expect(await screen.findByRole('button', { name: 'Like, 7 likes' })).toBeTruthy()
    expect(onSaved).toHaveBeenCalledTimes(1)
  })

  it('switches to a dislike, and takes a vote back when pressed again', async () => {
    api.fetch.mockResolvedValue(tallies(1))
    api.set.mockResolvedValueOnce({ likes: 1, dislikes: 2, mine: -1 })
    api.set.mockResolvedValueOnce({ likes: 1, dislikes: 1, mine: 0 })
    show(<Sample />)
    fireEvent.click(await screen.findByRole('button', { name: 'Dislike, 1 dislike' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
    fireEvent.click(await screen.findByRole('button', { name: 'Dislike, 2 dislikes' }))
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(2))
    expect(api.set.mock.calls).toEqual([['ann_1', -1], ['ann_1', 0]])
  })

  it('goes back and says why when the vote is not saved', async () => {
    api.set.mockRejectedValue(new DataError('No longer public.'))
    show(<Sample />)
    fireEvent.click(await screen.findByRole('button', { name: 'Like, 2 likes' }))
    await waitFor(() => expect(showError).toHaveBeenCalledWith('No longer public.'))
    expect(screen.getByRole('button', { name: 'Like, 2 likes' })).toBeTruthy()
  })

  it('opens sign-in for a signed-out visitor', async () => {
    useAuthStore.setState({ userId: null })
    show(<Sample />)
    fireEvent.click(await screen.findByRole('button', { name: 'Like, 2 likes' }))
    expect(useAuthPrompt.getState().isOpen).toBe(true)
    expect(api.set).not.toHaveBeenCalled()
  })

  it('shows an author the counts without buttons', async () => {
    show(<Sample isOwn />)
    expect(await screen.findByText('2 likes · 1 dislike')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('offers another try when the counts do not load', async () => {
    api.fetch.mockRejectedValue(new Error('down'))
    show(<Sample />)
    const retry = await screen.findByRole('button', { name: /Try again/ }, { timeout: 4000 })
    api.fetch.mockResolvedValue(tallies())
    fireEvent.click(retry)
    expect(await screen.findByRole('button', { name: 'Like, 2 likes' })).toBeTruthy()
  })
})

describe('annotations in watch mode', () => {
  const panel = (authorId: string) =>
    show(
      <LineAnnotationsPanel
        theme="dark"
        line={{ id: 1, uid: 'l1', timestamp: 4, speaker: 'A', text: 'Tugma' }}
        lineAnnotations={[{ id: 'ann_1', lineId: 1, start: 0, end: 5, body: 'A rhyme', author: 'fan', authorId, createdAt: 0 }]}
        onClose={onClose}
        onAdd={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
        canManage={() => false}
      />,
    )

  it('makes room for the sign-in dialog', async () => {
    useAuthStore.setState({ userId: null })
    panel('u2')
    fireEvent.click(await screen.findByRole('button', { name: 'Like, 2 likes' }))
    expect(onClose).toHaveBeenCalled()
    expect(useAuthPrompt.getState().isOpen).toBe(true)
  })

  it('lets the author see the counts only', async () => {
    panel('u1')
    expect(await screen.findByText('2 likes · 1 dislike')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /^Like/ })).toBeNull()
  })
})
