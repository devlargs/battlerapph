const EDGE_SIZE = 40;
const MAX_STEP = 24;

/**
 * Pixels to scroll a list per frame while a drag is held at its top or bottom,
 * faster the further the pointer goes. Without `includeInside`, only a pointer
 * outside the list scrolls it.
 */
export function getEdgeScrollStep(
  pointerY: number,
  list: { top: number; bottom: number },
  includeInside: boolean
): number {
  const edge = includeInside ? EDGE_SIZE : 0;
  const above = list.top + edge - pointerY;
  const below = pointerY - (list.bottom - edge);

  if (above > 0) {
    return -Math.min(MAX_STEP, Math.ceil(above / 4));
  }
  if (below > 0) {
    return Math.min(MAX_STEP, Math.ceil(below / 4));
  }
  return 0;
}
