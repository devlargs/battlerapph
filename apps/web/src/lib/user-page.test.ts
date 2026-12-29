import { describe, expect, it } from 'vitest'
import { userPageSeo, validateUserPageSearch } from './user-page'

describe('user page', () => {
  it('reads a page number and keeps it within reach', () => {
    expect(validateUserPageSearch({})).toEqual({ page: 1 })
    expect(validateUserPageSearch({ page: '3' })).toEqual({ page: 3 })
    expect(validateUserPageSearch({ page: 1e12 })).toEqual({ page: 500 })
  })

  it('stays out of search under one lowercase address', () => {
    expect(userPageSeo('Fan One', 1)).toMatchObject({ noindex: true, canonicalPath: '/user/fan%20one' })
    expect(userPageSeo('fan', 2)).toMatchObject({ canonicalPath: '/user/fan?page=2' })
  })
})
