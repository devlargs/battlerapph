export interface LineActionSources {
  focused: string | null
  hovered: string | null
  open: string | null
  current: string | null
}

export function pickLineActionTarget({
  focused,
  hovered,
  open,
  current,
}: LineActionSources): string | null {
  return focused ?? hovered ?? open ?? current ?? null
}

export const MAX_LINE_DISTANCE = 6

export function lineDistanceStep(
  index: number,
  activeIndex: number | null,
): number {
  if (activeIndex === null) return MAX_LINE_DISTANCE
  return Math.min(MAX_LINE_DISTANCE, Math.abs(index - activeIndex))
}
