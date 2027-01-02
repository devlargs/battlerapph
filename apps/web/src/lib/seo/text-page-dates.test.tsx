// @vitest-environment jsdom
import { createHash } from 'node:crypto'
import type { ReactNode } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'
import { collapseWhitespace } from '@battlerapph/utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import About from '#/components/About'
import Contact from '#/components/Contact'
import LegalPage from '#/components/LegalPage'
import { type LegalDocument, PRIVACY_POLICY, TERMS } from '#/constants/legal'
import { ABOUT_LAST_UPDATED, CONTACT_LAST_UPDATED } from '#/constants/text-pages'

vi.mock('#/components/ContactForm', () => ({ default: () => null }))

afterEach(cleanup)

const legalText = (document: LegalDocument) => () => (
  <LegalPage document={{ ...document, lastUpdated: '' }} />
)

type TextPageCase = {
  name: string
  component: () => ReactNode
  date: string
  dateIn: string
  recorded: { date: string; text: string }
}

const PAGES: TextPageCase[] = [
  {
    name: 'About',
    component: About,
    date: ABOUT_LAST_UPDATED,
    dateIn: 'ABOUT_LAST_UPDATED in constants/text-pages.ts',
    recorded: { date: '2026-12-29', text: '1a69bc4403dd786e' },
  },
  {
    name: 'Contact',
    component: Contact,
    date: CONTACT_LAST_UPDATED,
    dateIn: 'CONTACT_LAST_UPDATED in constants/text-pages.ts',
    recorded: { date: '2026-12-25', text: '9f35a3b24169599a' },
  },
  {
    name: 'Privacy',
    component: legalText(PRIVACY_POLICY),
    date: PRIVACY_POLICY.lastUpdated,
    dateIn: 'PRIVACY_POLICY.lastUpdated in constants/legal.ts',
    recorded: { date: '2026-12-29', text: '296eda094f275841' },
  },
  {
    name: 'Terms',
    component: legalText(TERMS),
    date: TERMS.lastUpdated,
    dateIn: 'TERMS.lastUpdated in constants/legal.ts',
    recorded: { date: '2026-12-29', text: '6e0c545c68139c6f' },
  },
]

async function textHash(component: () => ReactNode): Promise<string> {
  const router = createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  const article = await screen.findByRole('article')
  const text = collapseWhitespace(article.textContent ?? '')
  return createHash('sha256').update(text).digest('hex').slice(0, 16)
}

describe('text page dates', () => {
  it.each(PAGES)('$name has a new date when its words change', async (page) => {
    const current = { date: page.date, text: await textHash(page.component) }
    expect(
      current,
      `The words or the date of the ${page.name} page changed. If the words changed, set ${page.dateIn} to today. Then store the new date and text in this test.`,
    ).toEqual(page.recorded)
  })
})
