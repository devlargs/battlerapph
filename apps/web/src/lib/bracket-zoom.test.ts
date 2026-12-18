import { describe, expect, it } from 'vitest'
import { CANVAS_PADDING, MAX_ZOOM, canvasHeight, clampZoom, fitScale, minZoom, scrollForAnchor, zoomStep } from './bracket-zoom'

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

  it('respects the limits', () => {
    expect(zoomStep(1.9, 1, 0.5)).toBe(MAX_ZOOM)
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
