import { formatTimestamp } from '@battlerapph/utils'
import { ArrowDown, ArrowUp, SkipForward } from 'lucide-react'

import { Button } from '#/components/watch-sidebar/ui/button'

const DIRECTION_ICONS = {
  above: ArrowUp,
  below: ArrowDown,
  ahead: SkipForward,
}

interface JumpToVerseButtonProps {
  seconds: number
  direction: keyof typeof DIRECTION_ICONS
  onJump: (byKeyboard: boolean) => void
}

export function JumpToVerseButton({ seconds, direction, onJump }: JumpToVerseButtonProps) {
  const Icon = DIRECTION_ICONS[direction]

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
      <Button
        type="button"
        onClick={(event) => onJump(event.detail === 0)}
        className="pointer-events-auto h-11 bg-fg font-display text-base font-bold uppercase tracking-[0.04em] text-fg-inverse hover:bg-accent hover:text-accent-fg active:bg-accent active:text-accent-fg"
      >
        <Icon aria-hidden />
        Jump to verse
        <span className="font-mono text-xs font-normal tabular-nums tracking-normal">
          {formatTimestamp(seconds)}
        </span>
      </Button>
    </div>
  )
}
