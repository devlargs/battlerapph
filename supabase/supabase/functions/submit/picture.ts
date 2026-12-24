// Pure rules for an emcee avatar suggestion. No imports, so
// tools/src/function-checks/picture.test.mjs runs it under Node.

export const MAX_PICTURE_BYTES = 2 * 1024 * 1024
export const MAX_PICTURE_BASE64 = Math.ceil(MAX_PICTURE_BYTES / 3) * 4
export const MAX_PICTURE_LINK = 2000

export type SuggestedPicture = { bytes: Uint8Array; type: string; extension: string }

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte)

const RIFF = [0x52, 0x49, 0x46, 0x46]
const WEBP = [0x57, 0x45, 0x42, 0x50]
const JPEG = [0xff, 0xd8, 0xff]
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

// The type comes from the file's own bytes; whatever the client claims is ignored.
function pictureType(bytes: Uint8Array): Omit<SuggestedPicture, 'bytes'> | null {
  if (startsWith(bytes, RIFF) && startsWith(bytes, WEBP, 8)) return { type: 'image/webp', extension: 'webp' }
  if (startsWith(bytes, JPEG)) return { type: 'image/jpeg', extension: 'jpg' }
  if (startsWith(bytes, PNG)) return { type: 'image/png', extension: 'png' }
  return null
}

export function parsePicture(base64: string): SuggestedPicture | string {
  if (base64.length > MAX_PICTURE_BASE64) return 'The picture can be at most 2 MB.'
  let bytes: Uint8Array
  try {
    bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
  } catch {
    return 'The picture must be base64.'
  }
  if (bytes.length > MAX_PICTURE_BYTES) return 'The picture can be at most 2 MB.'
  const kind = pictureType(bytes)
  return kind ? { bytes, ...kind } : 'The picture must be a webp, jpeg or png file.'
}

export function isPictureLink(value: string): boolean {
  if (value.length > MAX_PICTURE_LINK || /\s/.test(value)) return false
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
