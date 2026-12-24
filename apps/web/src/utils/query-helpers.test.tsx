// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { cleanup, renderHook } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { battleDetailQueryOptions, featuredBattleQueryOptions } from '@battlerapph/data'
import { useApiQuery, useArchiveQuery } from './query-helpers'

const MINUTE = 60_000

function setup(queryKey: readonly unknown[], ageInMinutes: number) {
  const client = new QueryClient()
  client.setQueryData(queryKey, { name: 'from the page' }, { updatedAt: Date.now() - ageInMinutes * MINUTE })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return { wrapper, queryFn: vi.fn(() => Promise.resolve(null)) }
}

afterEach(cleanup)

describe('useArchiveQuery', () => {
  it.each([
    ['a battle', battleDetailQueryOptions('damsa-vs-towpher')],
    ['the featured battle', featuredBattleQueryOptions('2026-12')],
  ])('does not download %s again from a page rendered 59 minutes ago', (_, options) => {
    const { wrapper, queryFn } = setup(options.queryKey, 59)
    renderHook(() => useArchiveQuery({ ...options, queryFn } as never), { wrapper })
    expect(queryFn).not.toHaveBeenCalled()
  })

  it('downloads data older than an hour again', () => {
    const options = battleDetailQueryOptions('damsa-vs-towpher')
    const { wrapper, queryFn } = setup(options.queryKey, 61)
    renderHook(() => useArchiveQuery({ ...options, queryFn } as never), { wrapper })
    expect(queryFn).toHaveBeenCalledOnce()
  })
})

describe('useApiQuery', () => {
  it('downloads signed-in data again after 5 minutes', () => {
    const queryKey = ['getUserById', 'u1']
    const { wrapper, queryFn } = setup(queryKey, 6)
    renderHook(() => useApiQuery({ queryKey, queryFn }), { wrapper })
    expect(queryFn).toHaveBeenCalledOnce()
  })
})
