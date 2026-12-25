import { Info } from 'lucide-react'
import { type FocusEvent, type PointerEvent, useEffect, useId, useRef, useState } from 'react'

const HOVER_CLOSE_DELAY_MS = 150

export function DraftBadge() {
  const noteId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [isHovered, setIsHovered] = useState(false)
  const [isPinned, setIsPinned] = useState(false)
  const isOpen = isHovered || isPinned

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!isOpen) return
    const close = () => {
      setIsHovered(false)
      setIsPinned(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const closeOnPressElsewhere = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOnPressElsewhere)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOnPressElsewhere)
    }
  }, [isOpen])

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    clearTimeout(closeTimer.current)
    setIsHovered(true)
  }

  const handlePointerLeave = () => {
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setIsHovered(false), HOVER_CLOSE_DELAY_MS)
  }

  const handleBlur = (event: FocusEvent) => {
    if (event.relatedTarget) setIsPinned(false)
  }

  const togglePinned = () => {
    if (isPinned) setIsHovered(false)
    setIsPinned(!isPinned)
  }

  return (
    <div ref={rootRef} onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-describedby={noteId}
        onClick={togglePinned}
        onBlur={handleBlur}
        className="draft-badge"
      >
        Draft
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </button>
      <div
        id={noteId}
        hidden={!isOpen}
        className="absolute left-0 top-full z-30 mt-1 w-full max-w-sm border sm:left-auto sm:right-0 sm:mt-2 sm:w-72 border-line-strong bg-surface px-4 py-3 text-sm leading-normal text-fg shadow-md animate-in fade-in duration-150"
      >
        These lyrics have not been checked by hand yet. A person will transcribe them later on.
      </div>
    </div>
  )
}
