import assert from 'node:assert/strict'
import { test } from 'node:test'
import { correctedName, jpegOrientation, pictureSize } from './picture-size.mjs'

const frame = [0xff, 0xc2, 0, 11, 8, 0x04, 0x38, 0x03, 0x60, 1, 1, 0x11, 0]
const jfif = [0xff, 0xe0, 0, 4, 0, 0]
const huffman = [0xff, 0xc4, 0, 4, 9, 9]
const exif = (orientation) => [
  0xff, 0xe1, 0, 28, ...Buffer.from('Exif\0\0'), ...Buffer.from('II'), 42, 0, 8, 0, 0, 0,
  1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, orientation, 0,
]
const jpeg = (...parts) => Buffer.from([0xff, 0xd8, ...parts.flat()])
const webp = (kind, rest) => {
  const bytes = Buffer.alloc(40)
  bytes.write('RIFF', 0, 'latin1')
  bytes.write(`WEBP${kind}`, 8, 'latin1')
  for (const [at, value] of Object.entries(rest)) bytes[at] = value
  return bytes
}

test('a JPEG states its size after other segments', () => {
  assert.deepEqual(pictureSize(jpeg(jfif, huffman, frame)), { width: 864, height: 1080 })
})

test('a JPEG turned on its side swaps width and height', () => {
  assert.equal(jpegOrientation(jpeg(exif(6), frame)), 6)
  assert.deepEqual(pictureSize(jpeg(exif(6), frame)), { width: 1080, height: 864 })
  assert.deepEqual(pictureSize(jpeg(exif(3), frame)), { width: 864, height: 1080 })
})

test('all three kinds of WebP state their size', () => {
  assert.deepEqual(pictureSize(webp('VP8 ', { 26: 0x60, 27: 0x03, 28: 0x38, 29: 0x04 })), { width: 864, height: 1080 })
  const bits = 863 | (1079 << 14)
  const lossless = Object.fromEntries([0, 1, 2, 3].map((n) => [21 + n, (bits >>> (8 * n)) & 0xff]))
  assert.deepEqual(pictureSize(webp('VP8L', lossless)), { width: 864, height: 1080 })
  assert.deepEqual(pictureSize(webp('VP8X', { 24: 0x5f, 25: 0x03, 27: 0x37, 28: 0x04 })), { width: 864, height: 1080 })
})

test('other or cut-off files have no size', () => {
  assert.equal(pictureSize(Buffer.from('not a picture')), null)
  assert.equal(pictureSize(jpeg(jfif)), null)
})

test('only a wrong size changes a name', () => {
  const size = { width: 864, height: 1080 }
  assert.equal(correctedName('event/a-1--w=1440--h=1800.jpg', size), 'event/a-1--w=864--h=1080.jpg')
  assert.equal(correctedName('event/a-1--w=864--h=1080.jpg', size), null)
  assert.equal(correctedName('event/a-1.jpg', size), null)
})
