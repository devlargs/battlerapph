export const MAX_ZOOM = 2
export const ZOOM_STEP = 1.25

export function fitScale(viewportWidth: number, contentWidth: number) {
  if (viewportWidth <= 0 || contentWidth <= 0) return 1
  return Math.min(1, viewportWidth / contentWidth)
}

export function minZoom(fit: number) {
  return Math.min(fit, 1) * 0.5
}

export function clampZoom(scale: number, fit: number) {
  return Math.min(MAX_ZOOM, Math.max(minZoom(fit), scale))
}

export function zoomStep(scale: number, direction: 1 | -1, fit: number) {
  return clampZoom(direction === 1 ? scale * ZOOM_STEP : scale / ZOOM_STEP, fit)
}

export function scrollForAnchor({
  point,
  scale,
  anchor,
  offset,
}: {
  point: number
  scale: number
  anchor: number
  offset: number
}) {
  return Math.max(0, offset + point * scale - anchor)
}

export const CANVAS_PADDING = 16

/** The canvas keeps the height of the fitted bracket, whatever the zoom. */
export function canvasHeight(naturalHeight: number, fit: number) {
  return Math.ceil(naturalHeight * fit) + CANVAS_PADDING * 2
}
