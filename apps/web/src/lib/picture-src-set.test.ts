import { describe, expect, it } from 'vitest'
import { pictureSrcSet } from './picture-src-set'

const card = 'https://x.co/a-card-1--w=384--h=480.webp'
const original = 'https://x.co/a-1.webp?--w=1638--h=2048'

describe('pictureSrcSet', () => {
  it('offers the copy and the original by width', () => {
    expect(pictureSrcSet(card, original)).toBe(`${card} 384w, ${original} 1638w`)
  })

  it('offers nothing without a copy or without a known width', () => {
    expect(pictureSrcSet(null, original)).toBeUndefined()
    expect(pictureSrcSet(card, 'https://www.example.com/a.jpg')).toBeUndefined()
  })

  it('offers nothing when the original is no wider than the copy', () => {
    expect(pictureSrcSet(card, 'https://x.co/a-1--w=384--h=480.webp')).toBeUndefined()
  })
})
