export type TourPart = 'watch-mode' | 'tale-of-the-tape' | 'decision' | 'reviews'

export type TourStep = { part: TourPart; title: string; text: string }

export type Box = { top: number; left: number; width: number; height: number }

export type Size = { width: number; height: number }

const HEADER_HEIGHT = 56
const EDGE = 16
const GAP = 12
const SPOTLIGHT_PADDING = 8
const SCROLL_TOP = HEADER_HEIGHT + EDGE + SPOTLIGHT_PADDING

export function battleTourSteps(hasCommunityVote: boolean): TourStep[] {
  return [
    {
      part: 'watch-mode',
      title: 'Watch mode',
      text: 'Play the battle with the lyrics following along. Tap a line to jump to it, or show only one emcee’s bars.',
    },
    {
      part: 'tale-of-the-tape',
      title: 'Tale of the tape',
      text: 'See who battled, how it ended and each side’s record. Tap a name to open that emcee’s profile.',
    },
    {
      part: 'decision',
      title: 'The decision',
      text: hasCommunityVote
        ? 'Vote for the emcee you think won, then open Judges to see the official votes.'
        : 'See how each judge voted, and what they said about it.',
    },
    {
      part: 'reviews',
      title: 'Reviews',
      text: 'Rate the battle out of 5 and say why. Read what other fans thought of it too.',
    },
  ]
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

export function spotlightBox(target: Box, viewport: Size): Box {
  const height = target.height + SPOTLIGHT_PADDING * 2
  return {
    top: clamp(target.top - SPOTLIGHT_PADDING, -height - EDGE, viewport.height + EDGE),
    left: target.left - SPOTLIGHT_PADDING,
    width: target.width + SPOTLIGHT_PADDING * 2,
    height,
  }
}

export function tourScrollDelta(target: Box, card: Size, viewport: Size): number {
  const bottomWithCard = target.top + target.height + SPOTLIGHT_PADDING + GAP + card.height + EDGE
  if (target.top >= SCROLL_TOP && bottomWithCard <= viewport.height) return 0
  return target.top - SCROLL_TOP
}

export function placeTourCard(spotlight: Box, card: Size, viewport: Size): { top: number; left: number } {
  const maxTop = viewport.height - card.height - EDGE
  const maxLeft = viewport.width - card.width - EDGE
  const besideTop = clamp(spotlight.top, EDGE, Math.max(EDGE, maxTop))
  const alignedLeft = clamp(spotlight.left, EDGE, Math.max(EDGE, maxLeft))

  const below = spotlight.top + spotlight.height + GAP
  if (below >= EDGE && below <= maxTop) return { top: below, left: alignedLeft }

  const right = spotlight.left + spotlight.width + GAP
  if (right <= maxLeft) return { top: besideTop, left: right }

  const above = spotlight.top - GAP - card.height
  if (above >= EDGE && above <= maxTop) return { top: above, left: alignedLeft }

  const left = spotlight.left - GAP - card.width
  if (left >= EDGE) return { top: besideTop, left }

  return { top: Math.max(EDGE, maxTop), left: Math.max(EDGE, (viewport.width - card.width) / 2) }
}
