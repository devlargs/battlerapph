import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize, ZoomIn, ZoomOut } from 'lucide-react'
import {
  CANVAS_PADDING,
  CANVAS_QUERY,
  MAX_ZOOM,
  canvasHeight,
  clampZoom,
  fitCanvas,
  linksFitFingers,
  minZoom,
  scrollForAnchor,
  wheelZoomFactor,
  zoomStep,
} from '#/lib/bracket-zoom'

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type Anchor = { pointX: number; pointY: number; anchorX: number; anchorY: number }

const DRAG_THRESHOLD = 4

function ControlButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-9 w-9 items-center justify-center border border-line-strong text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  )
}

export default function ZoomViewport({
  children,
}: {
  children: (linksActive: boolean) => ReactNode
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const sizerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [natural, setNatural] = useState({ width: 0, height: 0 })
  const [fit, setFit] = useState(1)
  const [scale, setScale] = useState(1)
  const [fitted, setFitted] = useState(true)
  const [dragging, setDragging] = useState(false)
  const [hasCanvas, setHasCanvas] = useState(false)
  const scaleRef = useRef(scale)
  const fitRef = useRef(fit)
  const anchorRef = useRef<Anchor | null>(null)
  scaleRef.current = scale
  fitRef.current = fit

  useClientLayoutEffect(() => {
    const query = window.matchMedia(CANVAS_QUERY)
    const update = () => setHasCanvas(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useClientLayoutEffect(() => {
    const viewport = viewportRef.current
    const content = contentRef.current
    if (!hasCanvas || !viewport || !content) return
    const measure = () => {
      setNatural({ width: content.offsetWidth, height: content.offsetHeight })
      setFit(
        fitCanvas({
          viewportWidth: viewport.clientWidth,
          windowHeight: window.innerHeight,
          contentWidth: content.offsetWidth,
          contentHeight: content.offsetHeight,
        }),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(viewport)
    observer.observe(content)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [hasCanvas])

  useClientLayoutEffect(() => {
    if (fitted) setScale(fit)
  }, [fit, fitted])

  useClientLayoutEffect(() => {
    const viewport = viewportRef.current
    const sizer = sizerRef.current
    const anchor = anchorRef.current
    if (!viewport || !sizer || !anchor) return
    anchorRef.current = null
    viewport.scrollLeft = scrollForAnchor({
      point: anchor.pointX,
      scale,
      anchor: anchor.anchorX,
      offset: sizer.offsetLeft + CANVAS_PADDING,
    })
    viewport.scrollTop = scrollForAnchor({
      point: anchor.pointY,
      scale,
      anchor: anchor.anchorY,
      offset: sizer.offsetTop + CANVAS_PADDING,
    })
  }, [scale])

  const zoomTo = useCallback((next: number, clientX?: number, clientY?: number) => {
    const viewport = viewportRef.current
    const sizer = sizerRef.current
    const target = clampZoom(next, fitRef.current)
    if (!viewport || !sizer || target === scaleRef.current) return
    const viewportRect = viewport.getBoundingClientRect()
    const sizerRect = sizer.getBoundingClientRect()
    const x = clientX ?? viewportRect.left + viewport.clientWidth / 2
    const y = clientY ?? viewportRect.top + viewport.clientHeight / 2
    anchorRef.current = {
      pointX: (x - sizerRect.left - CANVAS_PADDING) / scaleRef.current,
      pointY: (y - sizerRect.top - CANVAS_PADDING) / scaleRef.current,
      anchorX: x - viewportRect.left,
      anchorY: y - viewportRect.top,
    }
    scaleRef.current = target
    setFitted(false)
    setScale(target)
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!hasCanvas || !viewport) return

    const onWheel = (event: WheelEvent) => {
      const pinch = event.ctrlKey || event.metaKey
      if (!pinch && (event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY))) return
      event.preventDefault()
      zoomTo(
        scaleRef.current * wheelZoomFactor(event.deltaY, event.deltaMode, pinch),
        event.clientX,
        event.clientY,
      )
    }

    let pinch: { distance: number; scale: number } | null = null
    const touchDistance = (touches: TouchList) =>
      Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY)
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 2) return
      pinch = { distance: touchDistance(event.touches), scale: scaleRef.current }
    }
    const onTouchMove = (event: TouchEvent) => {
      if (!pinch || event.touches.length !== 2) return
      event.preventDefault()
      const ratio = touchDistance(event.touches) / pinch.distance
      zoomTo(
        pinch.scale * ratio,
        (event.touches[0].clientX + event.touches[1].clientX) / 2,
        (event.touches[0].clientY + event.touches[1].clientY) / 2,
      )
    }
    const onTouchEnd = (event: TouchEvent) => {
      if (event.touches.length < 2) pinch = null
    }

    let drag: { x: number; y: number; left: number; top: number; moved: boolean } | null = null
    let suppressClick = false
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      const scrollable =
        viewport.scrollWidth > viewport.clientWidth || viewport.scrollHeight > viewport.clientHeight
      if (!scrollable) return
      drag = {
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft,
        top: viewport.scrollTop,
        moved: false,
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!drag) return
      const dx = event.clientX - drag.x
      const dy = event.clientY - drag.y
      if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      if (!drag.moved) {
        drag.moved = true
        setDragging(true)
      }
      viewport.scrollLeft = drag.left - dx
      viewport.scrollTop = drag.top - dy
    }
    const onPointerUp = () => {
      if (drag?.moved) {
        suppressClick = true
        setDragging(false)
        window.setTimeout(() => {
          suppressClick = false
        }, 0)
      }
      drag = null
    }
    const onClick = (event: MouseEvent) => {
      if (!suppressClick) return
      event.preventDefault()
      event.stopPropagation()
      suppressClick = false
    }
    const onDragStart = (event: DragEvent) => event.preventDefault()

    viewport.addEventListener('wheel', onWheel, { passive: false })
    viewport.addEventListener('touchstart', onTouchStart, { passive: true })
    viewport.addEventListener('touchmove', onTouchMove, { passive: false })
    viewport.addEventListener('touchend', onTouchEnd)
    viewport.addEventListener('touchcancel', onTouchEnd)
    viewport.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    viewport.addEventListener('click', onClick, true)
    viewport.addEventListener('dragstart', onDragStart)
    return () => {
      viewport.removeEventListener('wheel', onWheel)
      viewport.removeEventListener('touchstart', onTouchStart)
      viewport.removeEventListener('touchmove', onTouchMove)
      viewport.removeEventListener('touchend', onTouchEnd)
      viewport.removeEventListener('touchcancel', onTouchEnd)
      viewport.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      viewport.removeEventListener('click', onClick, true)
      viewport.removeEventListener('dragstart', onDragStart)
    }
  }, [hasCanvas, zoomTo])

  const measured = hasCanvas && natural.width > 0

  const zoomedPastFit = scale > fit + 0.001
  const linksActive = !hasCanvas || linksFitFingers(scale)

  return (
    <div className="lg:border lg:border-line lg:bg-bg-inset">
      <div className="hidden items-center justify-end gap-2 border-b border-line px-3 py-2 lg:flex">
        {linksActive ? null : (
          <span className="mr-auto text-sm leading-tight text-fg-muted">Tap to zoom in</span>
        )}
        <span className="label mr-1 tabular-nums" aria-live="polite">
          {Math.round(scale * 100)}%
        </span>
        <ControlButton
          label="Zoom out"
          disabled={scale <= minZoom(fit) + 0.001}
          onClick={() => zoomTo(zoomStep(scale, -1, fit))}
        >
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </ControlButton>
        <ControlButton
          label="Zoom in"
          disabled={scale >= MAX_ZOOM - 0.001}
          onClick={() => zoomTo(zoomStep(scale, 1, fit))}
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </ControlButton>
        <ControlButton
          label="Fit the whole bracket"
          disabled={fitted}
          onClick={() => {
            setFitted(true)
            setScale(fit)
          }}
        >
          <Maximize className="h-4 w-4" aria-hidden="true" />
        </ControlButton>
      </div>
      <div
        ref={viewportRef}
        onClick={
          linksActive
            ? undefined
            : (event) => zoomTo(zoomStep(scale, 1, fit), event.clientX, event.clientY)
        }
        className={`relative lg:flex lg:max-h-[80vh] lg:overflow-auto lg:overscroll-contain lg:[touch-action:pan-x_pan-y] ${
          dragging
            ? 'cursor-grabbing select-none'
            : !linksActive
              ? 'cursor-zoom-in'
              : zoomedPastFit ? 'cursor-grab' : ''
        }`}
        style={measured ? { height: canvasHeight(natural.height, fit) } : undefined}
      >
        <div
          ref={sizerRef}
          className="lg:m-auto lg:shrink-0"
          style={
            measured
              ? {
                  padding: CANVAS_PADDING,
                  width: natural.width * scale + CANVAS_PADDING * 2,
                  height: natural.height * scale + CANVAS_PADDING * 2,
                }
              : undefined
          }
        >
          <div
            ref={contentRef}
            className="origin-top-left lg:w-max"
            style={hasCanvas ? { transform: `scale(${scale})` } : undefined}
          >
            {children(linksActive)}
          </div>
        </div>
      </div>
    </div>
  )
}
