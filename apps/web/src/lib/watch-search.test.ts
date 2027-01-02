import { describe, expect, it } from 'vitest'
import { validateTimestampSearch } from './watch-search'

describe('validateTimestampSearch', () => {
  it('keeps whole seconds', () => {
    expect(validateTimestampSearch({ t: 754 })).toEqual({ t: 754 })
    expect(validateTimestampSearch({ t: '754' })).toEqual({ t: 754 })
  })

  it('keeps a line time to the hundredth of a second', () => {
    expect(validateTimestampSearch({ t: 754.678 })).toEqual({ t: 754.67 })
    expect(validateTimestampSearch({ t: 1.15 })).toEqual({ t: 1.15 })
    expect(validateTimestampSearch({ t: '12.5' })).toEqual({ t: 12.5 })
  })

  it('drops missing, negative and unreadable values', () => {
    expect(validateTimestampSearch({})).toEqual({})
    expect(validateTimestampSearch({ t: -1 })).toEqual({})
    expect(validateTimestampSearch({ t: 'abc' })).toEqual({})
    expect(validateTimestampSearch({ t: '' })).toEqual({})
  })
})
