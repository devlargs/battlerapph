import { describe, expect, it } from 'vitest'
import {
  SSR_MAX_LIST_PAGE,
  shouldNoindexList,
  shouldSsrList,
} from './list-search'

describe('shouldSsrList', () => {
  it('renders unfiltered pages up to the limit on the server', () => {
    expect(shouldSsrList({ q: '', page: 1 })).toBe(true)
    expect(shouldSsrList({ q: '', page: SSR_MAX_LIST_PAGE })).toBe(true)
  })

  it('skips server rendering beyond the limit or with a text query', () => {
    expect(shouldSsrList({ q: '', page: SSR_MAX_LIST_PAGE + 1 })).toBe(false)
    expect(shouldSsrList({ q: 'abra', page: 1 })).toBe(false)
  })
})

describe('shouldNoindexList', () => {
  it('lets server-rendered pages be indexed', () => {
    expect(shouldNoindexList({ q: '', page: 1 })).toBe(false)
    expect(shouldNoindexList({ q: '', page: SSR_MAX_LIST_PAGE })).toBe(false)
  })

  it('keeps pages beyond the server-rendered limit out of the index', () => {
    expect(shouldNoindexList({ q: '', page: SSR_MAX_LIST_PAGE + 1 })).toBe(true)
    expect(shouldNoindexList({ q: '', page: 58 })).toBe(true)
  })

  it('keeps text-query pages out of the index', () => {
    expect(shouldNoindexList({ q: 'abra', page: 1 })).toBe(true)
  })

  it('never indexes a page that is not server-rendered', () => {
    for (const q of ['', 'abra']) {
      for (let page = 1; page <= SSR_MAX_LIST_PAGE + 5; page++) {
        if (!shouldSsrList({ q, page })) {
          expect(shouldNoindexList({ q, page })).toBe(true)
        }
      }
    }
  })
})
