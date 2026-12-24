// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { NavigationProgress } from './NavigationProgress'

const router = vi.hoisted(() => ({ location: { href: '/' }, status: 'idle' }))
vi.mock('@tanstack/react-router', () => ({
  useRouterState: ({ select }: { select: (state: typeof router) => unknown }) => select(router),
}))
vi.mock('@tanstack/react-query', () => ({ useIsFetching: () => 0 }))

beforeEach(() => {
  vi.useFakeTimers()
  Object.assign(router, { location: { href: '/' }, status: 'idle' })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

function mount() {
  const view = render(<NavigationProgress />)
  return {
    navigate: (href: string, status: string) => {
      Object.assign(router, { location: { href }, status })
      view.rerender(<NavigationProgress />)
    },
    state: () => view.container.querySelector('.navigation-progress')?.getAttribute('data-state'),
  }
}

it('shows no bar on the first page', () => {
  const bar = mount()
  wait(2000)
  expect(bar.state()).toBeUndefined()
})

it('runs during a slow navigation, then completes and hides', () => {
  const bar = mount()
  bar.navigate('/battles', 'pending')
  wait(200)
  expect(bar.state()).toBe('running')
  bar.navigate('/battles', 'idle')
  wait(130)
  expect(bar.state()).toBe('finishing')
  wait(500)
  expect(bar.state()).toBeUndefined()
})

it('stays hidden when the navigation is quick', () => {
  const bar = mount()
  bar.navigate('/battles', 'idle')
  wait(130)
  wait(1000)
  expect(bar.state()).toBeUndefined()
})
