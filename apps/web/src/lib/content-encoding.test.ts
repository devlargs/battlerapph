import { describe, expect, it } from 'vitest'
import { isCompressibleType, negotiateEncoding } from './content-encoding'

describe('negotiateEncoding', () => {
  it('prefers brotli when both are accepted', () => {
    expect(negotiateEncoding('gzip, deflate, br, zstd')).toBe('br')
    expect(negotiateEncoding('br, gzip')).toBe('br')
  })

  it('falls back to gzip', () => {
    expect(negotiateEncoding('gzip')).toBe('gzip')
    expect(negotiateEncoding('deflate, gzip')).toBe('gzip')
  })

  it('honours quality values', () => {
    expect(negotiateEncoding('br;q=0, gzip')).toBe('gzip')
    expect(negotiateEncoding('br;q=0.5, gzip;q=0.8')).toBe('gzip')
    expect(negotiateEncoding('br;q=0, gzip;q=0')).toBeUndefined()
  })

  it('treats a wildcard as accepting both', () => {
    expect(negotiateEncoding('*')).toBe('br')
    expect(negotiateEncoding('*;q=0')).toBeUndefined()
    expect(negotiateEncoding('br;q=0, *')).toBe('gzip')
  })

  it('returns nothing without a usable header', () => {
    expect(negotiateEncoding(undefined)).toBeUndefined()
    expect(negotiateEncoding('')).toBeUndefined()
    expect(negotiateEncoding('identity')).toBeUndefined()
    expect(negotiateEncoding('deflate')).toBeUndefined()
  })
})

describe('isCompressibleType', () => {
  it('accepts text responses', () => {
    expect(isCompressibleType('text/html; charset=utf-8')).toBe(true)
    expect(isCompressibleType('application/xml')).toBe(true)
    expect(isCompressibleType('text/plain')).toBe(true)
    expect(isCompressibleType('application/json')).toBe(true)
    expect(isCompressibleType('image/svg+xml')).toBe(true)
  })

  it('rejects binary or missing types', () => {
    expect(isCompressibleType('image/png')).toBe(false)
    expect(isCompressibleType('application/octet-stream')).toBe(false)
    expect(isCompressibleType(null)).toBe(false)
  })
})
