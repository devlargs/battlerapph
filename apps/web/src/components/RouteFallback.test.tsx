// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { NotFoundPage, RouteError } from './RouteFallback'

afterEach(cleanup)

function renderAt(path: string, loader: () => Promise<unknown>) {
  const root = createRootRoute({ component: Outlet })
  const home = createRoute({ getParentRoute: () => root, path: '/' })
  const battle = createRoute({
    getParentRoute: () => root,
    path: '/battles/$battleId',
    loader,
    component: () => <p>battle loaded</p>,
  })
  const router = createRouter({
    routeTree: root.addChildren([home, battle]),
    history: createMemoryHistory({ initialEntries: [path] }),
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: NotFoundPage,
  })
  render(<RouterProvider router={router} />)
}

describe('route error page', () => {
  it('hides the error text, logs it, links home and retries', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('connect ECONNREFUSED 127.0.0.1:5432'))
      .mockResolvedValue({})

    renderAt('/battles/some-battle', loader)

    expect(await screen.findByText('This page didn’t load')).toBeTruthy()
    expect(document.body.textContent).not.toContain('ECONNREFUSED')
    expect(screen.getByRole('link', { name: 'Back to home' }).getAttribute('href')).toBe('/')
    expect(
      consoleError.mock.calls.some(([arg]) =>
        String(arg).includes('ECONNREFUSED'),
      ),
    ).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('battle loaded')).toBeTruthy()
    expect(loader).toHaveBeenCalledTimes(2)
    consoleError.mockRestore()
  })
})

describe('not-found page', () => {
  it('shows the branded message with a link home for an unknown address', async () => {
    renderAt('/no-such-page', async () => ({}))

    expect(await screen.findByText('Page not found')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Back to home' }).getAttribute('href')).toBe('/')
  })
})
