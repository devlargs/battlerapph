// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  useLocation,
} from '@tanstack/react-router'
import Navigation from './Navigation'

vi.mock('#/components/ThemeToggle', () => ({ default: () => null }))
vi.mock('#/hooks/use-omnisearch', () => ({
  useOmnisearch: () => ({ results: {}, lines: {} }),
}))

afterEach(cleanup)

const SECTIONS = ['Home', 'Emcees', 'Battles', 'Events', 'Tournaments', 'Venues', 'Leagues']

function Shell() {
  const { pathname } = useLocation()
  return (
    <>
      <Navigation
        currentPath={pathname}
        onNavigate={() => {}}
        user={null}
        onLoginClick={() => {}}
        onLogout={() => {}}
      />
      <Outlet />
    </>
  )
}

async function renderAt(path: string) {
  window.scrollTo = () => {}
  const root = createRootRoute({ component: Shell })
  const page = createRoute({ getParentRoute: () => root, path: '$', component: () => null })
  const router = createRouter({
    routeTree: root.addChildren([page]),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('navigation', { name: 'Primary' })
  return router
}

describe('header links', () => {
  it('lists every section, Leagues last', async () => {
    await renderAt('/')

    const links = within(screen.getByRole('navigation', { name: 'Primary' })).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(SECTIONS)
    expect(links.at(-1)?.getAttribute('href')).toBe('/leagues')
  })

  it('marks only Leagues on a league page', async () => {
    await renderAt('/leagues/fliptop')

    const links = within(screen.getByRole('navigation', { name: 'Primary' })).getAllByRole('link')
    const marked = links.filter((link) => link.className.includes('after:bg-accent'))
    expect(marked.map((link) => link.textContent)).toEqual(['Leagues'])
  })

  it('opens Leagues from the menu drawer and closes the drawer', async () => {
    const router = await renderAt('/')
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    const drawer = document.getElementById('mobile-menu')!
    expect(
      within(drawer).getAllByRole('link').map((link) => link.textContent),
    ).toEqual(SECTIONS)
    fireEvent.click(within(drawer).getByRole('link', { name: 'Leagues' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/leagues'))
    expect(document.getElementById('mobile-menu')).toBeNull()
  })
})
