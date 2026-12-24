import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'

import { Button } from '#/components/watch-sidebar/ui/button'
import { useTheme } from '#/hooks/watch/use-theme'
import { cn } from '#/lib/utils'
import type { WatchFrame } from '#/lib/watch-frame'
import {
  sidebarIconButton,
  sidebarMutedText,
  sidebarThemeClass,
} from '#/lib/watch-sidebar/sidebar-theme'

import '#/styles/watch-sidebar.css'

export function WatchLoadingFrame({ frame }: { frame: WatchFrame }) {
  const { theme } = useTheme('light')
  const battleLink = {
    to: '/battles/$battleId',
    params: { battleId: frame.handle },
    activeOptions: { exact: true },
  } as const

  return (
    <div className="battlerap-watch-layout h-full min-h-0 w-full flex-1 overflow-hidden bg-bg-inset">
      <header
        className={sidebarThemeClass(
          theme,
          'battlerap-watch-header battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact relative flex shrink-0 items-center gap-2 border-b border-t-[3px] border-line py-2 battlerap-sidebar-x-padding md:border-l md:py-2.5',
        )}
      >
        <Button
          asChild
          variant="ghost"
          size="icon"
          className={cn('-ml-2 size-11 shrink-0 md:size-9', sidebarIconButton(theme))}
        >
          <Link {...battleLink} aria-label="Back to battle page">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl font-bold uppercase leading-[1.05] tracking-[0.01em] md:text-2xl">
            {frame.title}
          </h1>
          <p
            className={cn(
              'mt-0.5 truncate font-mono text-[11px] uppercase tracking-[0.06em]',
              sidebarMutedText(theme),
            )}
          >
            {frame.subtitle}
          </p>
        </div>
      </header>

      <div className="battlerap-watch-video relative aspect-video max-h-[42dvh] w-full overflow-hidden bg-bg-inset md:aspect-auto md:max-h-none md:h-full md:min-h-0">
        <div className="label absolute inset-0 flex items-center justify-center bg-bg-inset text-fg-subtle">
          Loading video…
        </div>
      </div>

      <div
        className={sidebarThemeClass(
          theme,
          'battlerap-watch-lyrics battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact battlerap-sidebar-x-padding flex min-h-0 flex-col items-start gap-2 overflow-hidden border-line py-10 md:border-l',
        )}
      >
        <p role="status" className={cn('text-base', sidebarMutedText(theme))}>
          Loading lyrics…
        </p>
        <Link
          {...battleLink}
          className="wiki inline-flex min-h-11 items-center whitespace-nowrap text-base text-fg"
        >
          {frame.hasTranscript ? 'Read the full transcript' : 'Go to the battle page'}
        </Link>
      </div>
    </div>
  )
}
