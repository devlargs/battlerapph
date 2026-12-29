const MAX_SIDE = 1200
const AVATAR_SIDE = 320
const MAX_BYTES = 2 * 1024 * 1024
const QUALITY = 0.9

export const PICTURE_FILE_TYPES = 'image/png,image/jpeg,image/webp,image/gif,image/avif'

export type PreparedPicture = { dataUrl: string; base64: string }

export type PictureProblem = 'unreadable' | 'too_large'

export type ClipboardContent =
  | { kind: 'picture'; blob: Blob }
  | { kind: 'text'; text: string }
  | { kind: 'empty' }
  | { kind: 'blocked' }

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

type Frame = { x: number; y: number; width: number; height: number; maxSide: number }

function wholePicture({ width, height }: ImageBitmap): Frame {
  return { x: 0, y: 0, width, height, maxSide: MAX_SIDE }
}

export function centredSquare({ width, height }: { width: number; height: number }): Frame {
  const side = Math.min(width, height)
  return { x: (width - side) / 2, y: (height - side) / 2, width: side, height: side, maxSide: AVATAR_SIDE }
}

function draw(bitmap: ImageBitmap, frame: Frame, background: string | null): HTMLCanvasElement | null {
  const ratio = Math.min(1, frame.maxSide / Math.max(frame.width, frame.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(frame.width * ratio))
  canvas.height = Math.max(1, Math.round(frame.height * ratio))
  const context = canvas.getContext('2d')
  if (!context) return null
  if (background) {
    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.drawImage(bitmap, frame.x, frame.y, frame.width, frame.height, 0, 0, canvas.width, canvas.height)
  return canvas
}

async function shrink(bitmap: ImageBitmap, frame: Frame): Promise<Blob | null> {
  const canvas = draw(bitmap, frame, null)
  const webp = canvas ? await encode(canvas, 'image/webp') : null
  if (webp?.type === 'image/webp') return webp
  const opaque = draw(bitmap, frame, 'white')
  return opaque ? encode(opaque, 'image/jpeg') : null
}

function readDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function preparePicture(file: Blob): Promise<PreparedPicture | PictureProblem> {
  try {
    const bitmap = await createImageBitmap(file)
    const blob = await shrink(bitmap, wholePicture(bitmap)).finally(() => bitmap.close())
    if (!blob) return 'unreadable'
    if (blob.size > MAX_BYTES) return 'too_large'
    const dataUrl = await readDataUrl(blob)
    return { dataUrl, base64: dataUrl.slice(dataUrl.indexOf(',') + 1) }
  } catch {
    return 'unreadable'
  }
}

export async function prepareAvatar(file: Blob): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file)
    return await shrink(bitmap, centredSquare(bitmap)).finally(() => bitmap.close())
  } catch {
    return null
  }
}

export function canReadClipboard(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.clipboard?.read === 'function'
}

export async function readClipboard(): Promise<ClipboardContent> {
  try {
    const items = await navigator.clipboard.read()
    for (const item of items) {
      const type = item.types.find((candidate) => candidate.startsWith('image/'))
      if (type) return { kind: 'picture', blob: await item.getType(type) }
    }
    const textItem = items.find((item) => item.types.includes('text/plain'))
    const text = textItem ? (await (await textItem.getType('text/plain')).text()).trim() : ''
    return text ? { kind: 'text', text } : { kind: 'empty' }
  } catch {
    return { kind: 'blocked' }
  }
}
