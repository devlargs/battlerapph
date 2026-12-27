import { type ReactNode, type RefObject, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { pickLineActionTarget } from '#/lib/line-action-target'

export const LINE_ACTION_ATTR = 'data-line-action'
export const LINE_EDITOR_ATTR = 'data-line-editor'

interface LineActionPortalProps {
  containerRef: RefObject<HTMLElement | null>
  lineSelector: string
  keyAttr: string
  open: string | null
  current: string | null
  layoutKey?: unknown
  children: (key: string) => ReactNode
}

function isKeyboardFocus(element: Element): boolean {
  if (element.closest(`[${LINE_EDITOR_ATTR}]`)) return false
  if (element.closest(`[${LINE_ACTION_ATTR}]`)) return true
  try {
    return element.matches(':focus-visible')
  } catch {
    return false
  }
}

export function LineActionPortal({
  containerRef,
  lineSelector,
  keyAttr,
  open,
  current,
  layoutKey,
  children,
}: LineActionPortalProps) {
  const [focused, setFocused] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const lineKey = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null
      return target.closest(lineSelector)?.getAttribute(keyAttr) ?? null
    }

    const onPointerOver = (event: PointerEvent) => {
      const key = lineKey(event.target)
      if (key) setHovered(key)
    }
    const onPointerMove = (event: PointerEvent) => {
      if (event.movementX !== 0 || event.movementY !== 0) setFocused(null)
    }
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') setHovered(null)
    }
    const onFocusIn = (event: FocusEvent) => {
      const key = lineKey(event.target)
      const keyboard = event.target instanceof Element && isKeyboardFocus(event.target)
      setFocused(key && keyboard ? key : null)
    }
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget
      if (next instanceof Node && container.contains(next)) return
      setFocused(null)
    }

    container.addEventListener('pointerover', onPointerOver)
    container.addEventListener('pointerdown', onPointerOver)
    container.addEventListener('pointermove', onPointerMove)
    container.addEventListener('pointerleave', onPointerLeave)
    container.addEventListener('focusin', onFocusIn)
    container.addEventListener('focusout', onFocusOut)
    return () => {
      container.removeEventListener('pointerover', onPointerOver)
      container.removeEventListener('pointerdown', onPointerOver)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      container.removeEventListener('focusin', onFocusIn)
      container.removeEventListener('focusout', onFocusOut)
    }
  }, [containerRef, lineSelector, keyAttr])

  const target = pickLineActionTarget({ focused, hovered, open, current })

  useEffect(() => {
    const container = containerRef.current
    if (!container || !target) {
      setSlot(null)
      return
    }
    const line = container.querySelector<HTMLElement>(
      `${lineSelector}[${keyAttr}="${CSS.escape(target)}"]`,
    )
    setSlot(line)
  }, [containerRef, lineSelector, keyAttr, target, layoutKey])

  if (!target || !slot || slot.getAttribute(keyAttr) !== target) return null
  return createPortal(children(target), slot, target)
}
