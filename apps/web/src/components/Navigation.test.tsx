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

afterEach(() => {
  cleanup()
  visitor.user = null
})

const SECTIONS = ['Home', 'Emcees', 'Battles', 'Events', 'Tournaments', 'Venues', 'Leagues']

const visitor: { user: { email: string; name: string; image: null; initials: string } | null } = { user: null }

function Shell() {
  const { pathname } = useLocation()
  return (
    <>
      <Navigation
        currentPath={pathname}
        onNavigate={() => {}}
        user={visitor.user}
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

describe('account menu', () => {
  const LINKS = ['Account Settings', 'Preferences', 'Feedbacks']

  const openMenu = async () => {
    visitor.user = { email: 'fan@example.com', name: 'FAN', image: null, initials: 'F' }
    const router = await renderAt('/')
    const trigger = screen.getByRole('button', { name: 'Account menu' })
    trigger.focus()
    fireEvent.click(trigger)
    return { router, trigger, menu: screen.getByRole('navigation', { name: 'Account' }) }
  }

  const expectClosed = () => expect(screen.queryByRole('navigation', { name: 'Account' })).toBeNull()

  it('opens the three links without leaving the page', async () => {
    const { router, trigger, menu } = await openMenu()

    expect(within(menu).getAllByRole('link').map((link) => link.textContent)).toEqual(LINKS)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(router.state.location.pathname).toBe('/')
  })

  it('follows a link and closes', async () => {
    const { router, menu } = await openMenu()
    fireEvent.click(within(menu).getByRole('link', { name: 'Preferences' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/account/preferences'))
    expectClosed()

    fireEvent.click(screen.getByRole('button', { name: 'Account menu' }))
    const current = screen.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual(['Preferences'])
  })

  it('closes on Escape and gives focus back to the avatar', async () => {
    const { trigger, menu } = await openMenu()
    within(menu).getByRole('link', { name: 'Feedbacks' }).focus()
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })

    expectClosed()
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on a press outside and on a second press of the avatar', async () => {
    const { trigger } = await openMenu()
    fireEvent.pointerDown(document.body)
    expectClosed()

    fireEvent.click(trigger)
    fireEvent.click(trigger)
    expectClosed()
  })

  it('lists the same links in the small-screen menu', async () => {
    visitor.user = { email: 'fan@example.com', name: 'FAN', image: null, initials: 'F' }
    await renderAt('/')
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))

    const account = within(document.getElementById('mobile-menu')!).getByRole('navigation', { name: 'Account' })
    expect(within(account).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/account/settings',
      '/account/preferences',
      '/account/feedbacks',
    ])
  })
})
