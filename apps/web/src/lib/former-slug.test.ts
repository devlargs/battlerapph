import { describe, expect, it } from 'vitest'
import { formerSlugRedirect } from './former-slug'

const record = { _id: 'emc_123', slug: 'new-alias' }

describe('formerSlugRedirect', () => {
  it('redirects an address by id to the current slug', () => {
    expect(formerSlugRedirect('emc_123', record)).toBe('new-alias')
  })

  it('does not redirect an address by the current slug', () => {
    expect(formerSlugRedirect('new-alias', record)).toBeNull()
  })

  it('redirects a former slug to the current one', () => {
    expect(formerSlugRedirect('old-alias', record)).toBe('new-alias')
  })

  it('does not redirect a record without a slug', () => {
    expect(formerSlugRedirect('emc_123', { _id: 'emc_123', slug: null })).toBeNull()
  })
})
