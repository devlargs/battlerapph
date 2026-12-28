// @vitest-environment jsdom
import { Suspense } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE } from '#/constants/storage'
import { BATTLE_TOUR_DELAY_MS, useBattleTour } from '#/hooks/use-battle-tour'
import BattleTour from './BattleTour'

const ALL_PARTS = ['watch-mode', 'tale-of-the-tape', 'decision', 'reviews']

function Page({ battleId = 'bat_1', parts = ALL_PARTS }: { battleId?: string; parts?: string[] }) {
  const tour = useBattleTour(battleId)
  return (
    <Suspense>
      {parts.map((part) => (
        <div key={part} data-tour={part} />
      ))}
      {tour.isOpen ? (
        <BattleTour hasCommunityVote onSkip={tour.skip} onDismissForGood={tour.dismissForGood} />
      ) : null}
    </Suspense>
  )
}

const wait = () => act(() => vi.advanceTimersByTime(BATTLE_TOUR_DELAY_MS))
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const title = () => screen.queryByRole('heading')?.textContent ?? null

function open(parts?: string[]) {
  const view = render(<Page parts={parts} />)
  wait()
  return view
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  window.scrollBy = vi.fn() as typeof window.scrollBy
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  localStorage.clear()
  sessionStorage.clear()
  window.location.hash = ''
})

describe('battle page tour', () => {
  it('walks through the four parts and does not come back once finished', () => {
    const view = open()
    const seen = [title()]
    for (let i = 0; i < 3; i++) {
      press('Next')
      seen.push(title())
    }
    expect(seen).toEqual(['Watch mode', 'Tale of the tape', 'The decision', 'Reviews'])
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull()
    press('Done')
    expect(title()).toBeNull()
    expect(localStorage.getItem(STORAGE.battleTour)).toBe('true')
    view.unmount()
    open()
    expect(title()).toBeNull()
  })

  it('leaves out a part the battle does not have', () => {
    open(ALL_PARTS.slice(1))
    expect(title()).toBe('Tale of the tape')
    expect(screen.getByText('1 of 3')).toBeTruthy()
  })

  it('stays closed on other battles after Skip, until a later visit', () => {
    const view = open()
    press('Skip')
    view.rerender(<Page battleId="bat_2" />)
    wait()
    expect(title()).toBeNull()
    view.unmount()
    sessionStorage.clear()
    open()
    expect(title()).toBe('Watch mode')
  })

  it('treats Escape as Skip', () => {
    open()
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }))
    expect(title()).toBeNull()
    expect(localStorage.getItem(STORAGE.battleTour)).toBeNull()
  })

  it('never comes back after "Do not show this again"', () => {
    open().unmount()
    open()
    press('Do not show this again')
    cleanup()
    sessionStorage.clear()
    open()
    expect(title()).toBeNull()
  })

  it('does not open on a link to a line', () => {
    window.location.hash = '#line-12'
    open()
    expect(title()).toBeNull()
  })

  it('does not open when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    open()
    expect(title()).toBeNull()
  })
})
