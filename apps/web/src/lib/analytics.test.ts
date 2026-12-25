// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { googleTagSrc, loadGoogleTagAfterPage } from './analytics'

const ID = 'G-TEST'

const tagCount = () =>
  document.querySelectorAll(`script[src="${googleTagSrc(ID)}"]`).length

const setReadyState = (state: DocumentReadyState) =>
  vi.spyOn(document, 'readyState', 'get').mockReturnValue(state)

let cancel: (() => void) | undefined

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  vi.stubGlobal('requestIdleCallback', undefined)
})

afterEach(() => {
  cancel?.()
  cancel = undefined
  document.head.replaceChildren()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('loadGoogleTagAfterPage', () => {
  it('waits for the load event', () => {
    setReadyState('interactive')
    cancel = loadGoogleTagAfterPage(ID)
    vi.runAllTimers()
    expect(tagCount()).toBe(0)

    window.dispatchEvent(new Event('load'))
    expect(tagCount()).toBe(0)
    vi.runAllTimers()
    expect(tagCount()).toBe(1)
  })

  it('loads when the page has already finished loading', () => {
    setReadyState('complete')
    cancel = loadGoogleTagAfterPage(ID)
    vi.runAllTimers()
    expect(tagCount()).toBe(1)
  })

  it('waits for an idle moment, with a time limit', () => {
    const requestIdle = vi.fn((_run: () => void, _options: object) => 7)
    const cancelIdle = vi.fn()
    vi.stubGlobal('requestIdleCallback', requestIdle)
    vi.stubGlobal('cancelIdleCallback', cancelIdle)
    setReadyState('complete')
    cancel = loadGoogleTagAfterPage(ID)
    expect(tagCount()).toBe(0)
    expect(requestIdle.mock.calls[0]?.[1]).toEqual({ timeout: 2000 })

    requestIdle.mock.calls[0]?.[0]()
    expect(tagCount()).toBe(1)
  })

  it('does nothing once cancelled', () => {
    setReadyState('interactive')
    loadGoogleTagAfterPage(ID)()
    window.dispatchEvent(new Event('load'))
    vi.runAllTimers()
    expect(tagCount()).toBe(0)
  })

  it('adds the tag only once', () => {
    setReadyState('complete')
    loadGoogleTagAfterPage(ID)
    cancel = loadGoogleTagAfterPage(ID)
    vi.runAllTimers()
    expect(tagCount()).toBe(1)
  })
})
