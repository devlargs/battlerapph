export const MAX_ZOOM = 2
export const ZOOM_STEP = 1.25
export const NATURAL_ZOOM = 1
export const MIN_LINK_ZOOM = 0.75
export const CANVAS_MAX_SCREEN = 0.8
export const CANVAS_QUERY = '(min-width: 1024px)'

export function linksFitFingers(scale: number) {
  return scale >= MIN_LINK_ZOOM
}

export function fitScale(viewportWidth: number, contentWidth: number) {
  if (viewportWidth <= 0 || contentWidth <= 0) return 1
  return Math.min(1, viewportWidth / contentWidth)
}

export function fitCanvas({
  viewportWidth,
  windowHeight,
  contentWidth,
  contentHeight,
}: {
  viewportWidth: number
  windowHeight: number
  contentWidth: number
  contentHeight: number
}) {
  const room = CANVAS_PADDING * 2
  const byWidth = fitScale(viewportWidth - room, contentWidth)
  const byHeight = fitScale(windowHeight * CANVAS_MAX_SCREEN - room, contentHeight)
  return Math.min(byWidth, Math.max(MIN_LINK_ZOOM, byHeight))
}

export function minZoom(fit: number) {
  return Math.min(fit, 1) * 0.5
}

export function clampZoom(scale: number, fit: number) {
  return Math.min(MAX_ZOOM, Math.max(minZoom(fit), scale))
}

export function zoomStep(scale: number, direction: 1 | -1, fit: number) {
  if (direction === 1 && !linksFitFingers(scale)) return NATURAL_ZOOM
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

const WHEEL_LINE_PX = 16
const WHEEL_PAGE_PX = 800
const WHEEL_MAX_DELTA = 100

export function wheelZoomFactor(deltaY: number, deltaMode: number, pinch: boolean) {
  const px = deltaY * (deltaMode === 1 ? WHEEL_LINE_PX : deltaMode === 2 ? WHEEL_PAGE_PX : 1)
  const delta = Math.max(-WHEEL_MAX_DELTA, Math.min(WHEEL_MAX_DELTA, px))
  return Math.exp(-delta * (pinch ? 0.01 : 0.002))
}
