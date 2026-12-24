type ImageSize = { width: number; height: number }

export function imageSizeFromUrl(url: string | null | undefined): ImageSize | undefined {
  const match = url?.match(/--w=(\d+)--h=(\d+)/)
  if (!match) return undefined
  const size = { width: Number(match[1]), height: Number(match[2]) }
  return size.width > 0 && size.height > 0 ? size : undefined
}
