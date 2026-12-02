import type { LineAnnotation } from '#/lib/battle-lyrics/types'

export function getAnnotationsForLine(
  annotations: LineAnnotation[],
  lineId: number,
): LineAnnotation[] {
  return annotations
    .filter((a) => a.lineId === lineId)
    .sort((a, b) => a.start - b.start)
}
