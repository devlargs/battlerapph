// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import ArchiveGuide from './ArchiveGuide'

afterEach(cleanup)

it('links to every part of the archive without any data', async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: ArchiveGuide }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2, name: 'Inside the archive' })
  const paths = screen
    .getAllByRole('link')
    .map((link) => new URL(link.getAttribute('href') ?? '', 'http://localhost').pathname)
  expect(paths.sort()).toEqual([
    '/about',
    '/battles',
    '/contact',
    '/emcees',
    '/events',
    '/leagues',
    '/locations',
    '/tournaments',
  ])
})
