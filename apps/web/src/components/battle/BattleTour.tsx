import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import {
  battleTourSteps,
  placeTourCard,
  spotlightBox,
  tourScrollDelta,
  type Box,
  type TourPart,
} from '#/lib/battle-tour'

const SETTLE_MS = 120

const BUTTON_BASE =
  'inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-4 font-display text-base font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out'
const OUTLINE_BUTTON = `${BUTTON_BASE} border border-line-strong text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse active:bg-fg-muted`
const ACCENT_BUTTON = `${BUTTON_BASE} bg-accent text-accent-fg hover:bg-accent-hover active:bg-accent`
const QUIET_BUTTON =
  'inline-flex min-h-11 items-center whitespace-nowrap text-sm text-fg-muted underline decoration-line-strong underline-offset-4 transition-colors duration-[--dur-fast] ease-out hover:text-fg hover:decoration-accent active:text-fg-muted'

function findPart(part: TourPart) {
  return document.querySelector<HTMLElement>(`[data-tour="${part}"]`)
}

function viewportSize() {
  return { width: document.documentElement.clientWidth, height: window.innerHeight }
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}

export default function BattleTour({
  hasCommunityVote,
  onSkip,
  onDismissForGood,
}: {
  hasCommunityVote: boolean
  onSkip: () => void
  onDismissForGood: () => void
}) {
  const [steps] = useState(() => battleTourSteps(hasCommunityVote).filter((step) => findPart(step.part)))
  const [index, setIndex] = useState(0)
  const [spotlight, setSpotlight] = useState<Box | null>(null)
  const [cardPosition, setCardPosition] = useState<{ top: number; left: number } | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const textId = useId()

  const step = steps[index]
  const part = step?.part
  const isLast = index === steps.length - 1

  const measure = useCallback(() => {
    const target = part ? findPart(part) : null
    if (!target) return null
    const box = spotlightBox(target.getBoundingClientRect(), viewportSize())
    setSpotlight(box)
    return box
  }, [part])

  const placeCard = useCallback(() => {
    const box = measure()
    const card = cardRef.current
    if (!box || !card) return
    setCardPosition(
      placeTourCard(box, { width: card.offsetWidth, height: card.offsetHeight }, viewportSize()),
    )
  }, [measure])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    cardRef.current?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const target = part ? findPart(part) : null
    const card = cardRef.current
    if (!target || !card) return

    let settleTimer: ReturnType<typeof setTimeout>
    const follow = () => {
      measure()
      clearTimeout(settleTimer)
      settleTimer = setTimeout(placeCard, SETTLE_MS)
    }

    const delta = tourScrollDelta(
      target.getBoundingClientRect(),
      { width: card.offsetWidth, height: card.offsetHeight },
      viewportSize(),
    )
    if (delta !== 0) window.scrollBy({ top: delta, behavior: scrollBehavior() })
    follow()

    const resizes = new ResizeObserver(follow)
    resizes.observe(document.body)
    resizes.observe(target)
    resizes.observe(card)
    window.addEventListener('scroll', follow, { passive: true })
    window.addEventListener('resize', follow)
    return () => {
      clearTimeout(settleTimer)
      resizes.disconnect()
      window.removeEventListener('scroll', follow)
      window.removeEventListener('resize', follow)
    }
  }, [part, measure, placeCard])

  if (!step) return null

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={textId}
      onCancel={(event) => {
        event.preventDefault()
        onSkip()
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-fg backdrop:bg-transparent"
    >
      {spotlight ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed outline-2 outline-accent"
          style={{ ...spotlight, boxShadow: '0 0 0 200vmax var(--overlay)' }}
        />
      ) : null}

      <div
        ref={cardRef}
        tabIndex={-1}
        className={`fixed left-0 top-0 w-[min(22rem,calc(100vw-2rem))] border border-t-[3px] border-line-strong border-t-fg bg-surface p-4 shadow-md outline-none transition-[transform,opacity] duration-[--dur-slow] ease-out motion-reduce:transition-none sm:p-5 ${
          cardPosition ? 'opacity-100' : 'opacity-0'
        }`}
        style={
          cardPosition
            ? { transform: `translate(${cardPosition.left}px, ${cardPosition.top}px)` }
            : undefined
        }
      >
        <div aria-live="polite" aria-atomic="true">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id={titleId} className="min-w-0 font-display text-2xl font-bold uppercase leading-none text-fg">
              {step.title}
            </h2>
            <p className="tnum shrink-0 whitespace-nowrap text-sm text-fg-subtle">
              {index + 1} of {steps.length}
            </p>
          </div>
          <p id={textId} className="mt-3 text-base leading-normal text-fg-muted">
            {step.text}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          {isLast ? null : (
            <button type="button" onClick={onSkip} className={OUTLINE_BUTTON}>
              Skip
            </button>
          )}
          <button
            type="button"
            onClick={isLast ? onDismissForGood : () => setIndex(index + 1)}
            className={ACCENT_BUTTON}
          >
            {isLast ? 'Done' : 'Next'}
          </button>
        </div>

        {isLast ? null : (
          <div className="-mb-2 mt-4 border-t border-line pt-2">
            <button type="button" onClick={onDismissForGood} className={QUIET_BUTTON}>
              Do not show this again
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
