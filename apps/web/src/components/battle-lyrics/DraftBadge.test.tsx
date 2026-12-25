// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DraftBadge } from './DraftBadge'

const badge = () => screen.getByRole('button', { name: 'Draft' })
const isNoteShown = () => !screen.getByText(/have not been checked by hand yet/).hidden

describe('DraftBadge', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    render(<DraftBadge />)
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('keeps the note closed at first', () => {
    expect(isNoteShown()).toBe(false)
    expect(badge().getAttribute('aria-expanded')).toBe('false')
  })

  it('opens and closes on press', () => {
    fireEvent.click(badge())
    expect(isNoteShown()).toBe(true)
    expect(badge().getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(badge())
    expect(isNoteShown()).toBe(false)
  })

  it('follows the mouse and closes shortly after it leaves', () => {
    fireEvent.pointerOver(badge(), { pointerType: 'mouse' })
    expect(isNoteShown()).toBe(true)
    fireEvent.pointerOut(badge(), { pointerType: 'mouse' })
    expect(isNoteShown()).toBe(true)
    act(() => vi.advanceTimersByTime(200))
    expect(isNoteShown()).toBe(false)
  })

  it('stays open after the mouse leaves once pressed', () => {
    fireEvent.pointerOver(badge(), { pointerType: 'mouse' })
    fireEvent.click(badge())
    fireEvent.pointerOut(badge(), { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(200))
    expect(isNoteShown()).toBe(true)
  })

  it('closes on Escape and on a press elsewhere', () => {
    fireEvent.click(badge())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(isNoteShown()).toBe(false)
    fireEvent.click(badge())
    fireEvent.pointerDown(document.body)
    expect(isNoteShown()).toBe(false)
  })
})
