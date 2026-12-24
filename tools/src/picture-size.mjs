// Reads what a picture file says about itself, without decoding it.

/** The EXIF orientation of a JPEG (1 is upright; browsers turn the picture, cwebp does not). */
export function jpegOrientation(bytes) {
  if (bytes.length < 4 || bytes.readUInt16BE(0) !== 0xffd8) return 1
  for (let at = 2; at + 4 <= bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda; ) {
    const length = bytes.readUInt16BE(at + 2)
    if (bytes[at + 1] === 0xe1 && bytes.toString('latin1', at + 4, at + 10) === 'Exif\0\0') {
      const tiff = bytes.subarray(at + 10, at + 2 + length)
      const little = tiff.toString('latin1', 0, 2) === 'II'
      const u16 = (offset) => (little ? tiff.readUInt16LE(offset) : tiff.readUInt16BE(offset))
      const start = little ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4)
      for (let entry = 0; entry < u16(start); entry += 1) {
        const offset = start + 2 + entry * 12
        if (u16(offset) === 0x0112) return u16(offset + 8)
      }
      return 1
    }
    at += 2 + length
  }
  return 1
}

function jpegSize(bytes) {
  for (let at = 2; at + 9 <= bytes.length && bytes[at] === 0xff; ) {
    const marker = bytes[at + 1]
    if (marker === 0xff) {
      at += 1
      continue
    }
    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
    if (isFrame) {
      const size = { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) }
      return jpegOrientation(bytes) >= 5 ? { width: size.height, height: size.width } : size
    }
    at += 2 + bytes.readUInt16BE(at + 2)
  }
  return null
}

function webpSize(bytes) {
  if (bytes.length < 30) return null
  const kind = bytes.toString('latin1', 12, 16)
  if (kind === 'VP8X') return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 }
  if (kind === 'VP8L') {
    const bits = bytes.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 }
  }
  if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
  return null
}

/** The size a browser shows a JPEG or WebP at; null for anything else. */
export function pictureSize(bytes) {
  if (bytes.length > 4 && bytes.readUInt16BE(0) === 0xffd8) return jpegSize(bytes)
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return webpSize(bytes)
  return null
}

/** The same file name with the real size in it, or null when it states no size or the right one. */
export function correctedName(name, { width, height }) {
  const corrected = name.replace(/--w=\d+--h=\d+/, `--w=${width}--h=${height}`)
  return corrected === name ? null : corrected
}
