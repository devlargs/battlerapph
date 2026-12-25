import { describe, expect, it } from 'vitest'
import { resolveEmceeFace } from '../queries/emcees'

describe('resolveEmceeFace', () => {
  it('prefers the small copy and falls back to the picture', () => {
    expect(resolveEmceeFace({ image: 'a.webp', faceImage: 'a-face.webp' })).toBe('a-face.webp')
    expect(resolveEmceeFace({ image: null, imageSource: 'a.jpg', faceImage: null })).toBe('a.jpg')
    expect(resolveEmceeFace({ image: null })).toBeNull()
  })
})
