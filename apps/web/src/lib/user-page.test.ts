import { describe, expect, it } from 'vitest'
import { formatProps, userPageSeo, validateUserPageSearch } from './user-page'

describe('user page', () => {
  it('reads a page number and keeps it within reach', () => {
    expect(validateUserPageSearch({})).toEqual({ page: 1, annotations: 1 })
    expect(validateUserPageSearch({ page: '3', annotations: '2' })).toEqual({ page: 3, annotations: 2 })
    expect(validateUserPageSearch({ page: 1e12 })).toEqual({ page: 500, annotations: 1 })
  })

  it('stays out of search under one lowercase address', () => {
    expect(userPageSeo('Fan One', { page: 1, annotations: 1 })).toMatchObject({ noindex: true, canonicalPath: '/user/fan%20one' })
    expect(userPageSeo('fan', { page: 2, annotations: 1 })).toMatchObject({ canonicalPath: '/user/fan?page=2' })
    expect(userPageSeo('fan', { page: 2, annotations: 3 })).toMatchObject({ canonicalPath: '/user/fan?page=2&annotations=3' })
  })

  it('writes props with a real minus sign', () => {
    expect([formatProps(1234), formatProps(0), formatProps(-3)]).toEqual(['1,234', '0', '−3'])
  })
})
