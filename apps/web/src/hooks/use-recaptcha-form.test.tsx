// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { preloadRecaptcha } = vi.hoisted(() => ({ preloadRecaptcha: vi.fn() }))

vi.mock('#/services/recaptcha', () => ({ preloadRecaptcha }))

import { useRecaptchaForm } from './use-recaptcha-form'

const isMarked = () => document.documentElement.hasAttribute('data-recaptcha-form')

beforeEach(() => preloadRecaptcha.mockClear())
afterEach(cleanup)

describe('useRecaptchaForm', () => {
  it('marks the page only while the form is open', () => {
    const form = renderHook(() => useRecaptchaForm())
    expect(isMarked()).toBe(true)
    expect(preloadRecaptcha).toHaveBeenCalledOnce()
    form.unmount()
    expect(isMarked()).toBe(false)
  })

  it('keeps the mark until the last open form closes', () => {
    const first = renderHook(() => useRecaptchaForm())
    const second = renderHook(() => useRecaptchaForm())
    first.unmount()
    expect(isMarked()).toBe(true)
    second.unmount()
    expect(isMarked()).toBe(false)
  })

  it('waits until the visitor can send the form', () => {
    const form = renderHook(({ isSignedIn }) => useRecaptchaForm(isSignedIn), {
      initialProps: { isSignedIn: false },
    })
    expect(isMarked()).toBe(false)
    expect(preloadRecaptcha).not.toHaveBeenCalled()
    form.rerender({ isSignedIn: true })
    expect(isMarked()).toBe(true)
    form.rerender({ isSignedIn: false })
    expect(isMarked()).toBe(false)
  })
})
