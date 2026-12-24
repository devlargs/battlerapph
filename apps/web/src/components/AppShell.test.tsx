// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import AppShell from './AppShell'
import LegalPage from './LegalPage'
import { PRIVACY_POLICY, TERMS } from '#/constants/legal'

vi.mock('#/components/Navigation', () => ({ default: () => null }))
vi.mock('#/components/auth/AuthOverlay', () => ({ default: () => null }))
vi.mock('#/hooks/useAppAuth', () => ({
  useAppAuth: () => ({ navUser: null, handleLogout: () => {} }),
}))
vi.mock('#/hooks/use-hide-results', () => ({
  useHideResultsAccountSync: () => {},
}))
vi.mock('#/services/recaptcha', () => ({
  preloadRecaptcha: () => {},
  getRecaptchaToken: async () => 'token',
}))

afterEach(cleanup)

function renderAt(path: string) {
  window.scrollTo = () => {}
  const root = createRootRoute({ component: AppShell })
  const home = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: () => <p>home page</p>,
  })
  const privacy = createRoute({
    getParentRoute: () => root,
    path: '/privacy',
    component: () => <LegalPage document={PRIVACY_POLICY} />,
  })
  const terms = createRoute({
    getParentRoute: () => root,
    path: '/terms',
    component: () => <LegalPage document={TERMS} />,
  })
  const router = createRouter({
    routeTree: root.addChildren([home, privacy, terms]),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  render(<RouterProvider router={router} />)
  return router
}

describe('footer', () => {
  it('links Privacy to the privacy page', async () => {
    const router = renderAt('/')
    await screen.findByText('home page')

    const link = screen.getByRole('link', { name: 'Privacy' })
    expect(link.getAttribute('href')).toBe('/privacy')
    fireEvent.click(link)

    expect(await screen.findByRole('heading', { level: 1, name: 'Privacy policy' })).toBeTruthy()
    expect(router.state.location.pathname).toBe('/privacy')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('links Terms to the terms page', async () => {
    renderAt('/')
    await screen.findByText('home page')

    fireEvent.click(screen.getByRole('link', { name: 'Terms' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Terms & conditions' }),
    ).toBeTruthy()
  })

  it('opens the Submissions dialog with the contact form instead of an email', async () => {
    renderAt('/')
    await screen.findByText('home page')

    fireEvent.click(screen.getByRole('button', { name: 'Submissions' }))

    const dialog = screen.getByRole('dialog', { name: 'Submissions & contact' })
    expect(dialog.textContent).not.toContain('submissions@battlerapph.com')
    expect(await screen.findByRole('form', { name: 'Contact form' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Send message' })).toBeTruthy()
  })
})

describe('legal pages', () => {
  it('says the mobile app collects no analytics', async () => {
    renderAt('/privacy')
    await screen.findByRole('heading', { level: 1, name: 'Privacy policy' })

    expect(document.body.textContent).toContain('collects no analytics')
    expect(document.body.textContent).toContain('removed')
  })
})
