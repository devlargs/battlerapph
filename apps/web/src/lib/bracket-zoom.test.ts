import { describe, expect, it } from 'vitest'
import {
  CANVAS_PADDING,
  MAX_ZOOM,
  canvasHeight,
  clampZoom,
  fitCanvas,
  fitScale,
  linksFitFingers,
  minZoom,
  scrollForAnchor,
  wheelZoomFactor,
  zoomStep,
} from './bracket-zoom'

describe('fitScale', () => {
  it('shrinks a bracket wider than the viewport to fit', () => {
    expect(fitScale(700, 1400)).toBe(0.5)
  })

  it('never enlarges a bracket narrower than the viewport', () => {
    expect(fitScale(1400, 700)).toBe(1)
  })

  it('falls back to natural size before anything is measured', () => {
    expect(fitScale(0, 1400)).toBe(1)
    expect(fitScale(700, 0)).toBe(1)
  })
})

describe('fitCanvas', () => {
  const screen = { viewportWidth: 1232, windowHeight: 915 }

  it('keeps a bracket that fits at its natural size', () => {
    expect(fitCanvas({ ...screen, contentWidth: 1168, contentHeight: 560 })).toBe(1)
  })

  it('shrinks a tall bracket so its bottom is not cut off', () => {
    expect(fitCanvas({ ...screen, contentWidth: 1168, contentHeight: 800 })).toBeCloseTo(0.875)
  })

  it('never shrinks for height past the size where links can be tapped', () => {
    expect(fitCanvas({ ...screen, contentWidth: 1168, contentHeight: 4000 })).toBe(0.75)
  })

  it('still shrinks as far as the width needs', () => {
    expect(fitCanvas({ ...screen, contentWidth: 2400, contentHeight: 560 })).toBe(0.5)
  })
})

describe('clampZoom', () => {
  it('stops at twice the natural size', () => {
    expect(clampZoom(5, 0.5)).toBe(MAX_ZOOM)
  })

  it('stops at half the fit scale', () => {
    expect(clampZoom(0.01, 0.5)).toBe(0.25)
    expect(minZoom(3)).toBe(0.5)
  })
})

describe('zoomStep', () => {
  it('steps in and out by a quarter', () => {
    expect(zoomStep(1, 1, 0.5)).toBe(1.25)
    expect(zoomStep(1.25, -1, 0.5)).toBe(1)
  })

  it('goes straight to natural size from a scale too small to tap', () => {
    expect(zoomStep(0.29, 1, 0.29)).toBe(1)
    expect(zoomStep(0.74, 1, 0.5)).toBe(1)
    expect(zoomStep(0.75, 1, 0.5)).toBeCloseTo(0.9375)
  })

  it('still zooms out gradually from a small scale', () => {
    expect(zoomStep(0.5, -1, 0.5)).toBe(0.4)
  })

  it('respects the limits', () => {
    expect(zoomStep(1.9, 1, 0.5)).toBe(MAX_ZOOM)
  })
})

describe('linksFitFingers', () => {
  it('needs three quarters of the natural size', () => {
    expect(linksFitFingers(0.74)).toBe(false)
    expect(linksFitFingers(0.75)).toBe(true)
  })
})

describe('scrollForAnchor', () => {
  it('keeps the point under the anchor in place', () => {
    expect(scrollForAnchor({ point: 150, scale: 2, anchor: 50, offset: 0 })).toBe(250)
  })

  it('accounts for a centred bracket', () => {
    expect(scrollForAnchor({ point: 150, scale: 2, anchor: 50, offset: 20 })).toBe(270)
  })

  it('never scrolls before the start', () => {
    expect(scrollForAnchor({ point: 10, scale: 0.5, anchor: 50, offset: 0 })).toBe(0)
  })
})

describe('canvasHeight', () => {
  it('is the fitted bracket height plus padding, independent of zoom', () => {
    expect(canvasHeight(600, 0.5)).toBe(300 + CANVAS_PADDING * 2)
  })

  it('rounds up so the fitted bracket never needs scrolling', () => {
    expect(canvasHeight(601, 0.5)).toBe(301 + CANVAS_PADDING * 2)
  })
})

describe('wheelZoomFactor', () => {
  it('zooms in on wheel up and out on wheel down', () => {
    expect(wheelZoomFactor(-100, 0, false)).toBeGreaterThan(1)
    expect(wheelZoomFactor(100, 0, false)).toBeLessThan(1)
    expect(wheelZoomFactor(0, 0, false)).toBe(1)
  })

  it('makes one mouse notch close to one button step', () => {
    expect(wheelZoomFactor(-100, 0, false)).toBeCloseTo(Math.exp(0.2))
  })

  it('treats line and page deltas as pixels', () => {
    expect(wheelZoomFactor(3, 1, false)).toBeCloseTo(wheelZoomFactor(48, 0, false))
    expect(wheelZoomFactor(1, 2, false)).toBe(wheelZoomFactor(100, 0, false))
  })

  it('caps a single large event', () => {
    expect(wheelZoomFactor(5000, 0, false)).toBe(wheelZoomFactor(100, 0, false))
  })

  it('is more sensitive for a pinch', () => {
    expect(wheelZoomFactor(10, 0, true)).toBeCloseTo(Math.exp(-0.1))
  })
})
