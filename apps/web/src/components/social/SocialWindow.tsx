import { useEffect, useRef, useState } from 'react'
import { ExternalLink, X } from 'lucide-react'
import type { SocialEmbed } from '#/lib/social-embed'

interface SocialWindowProps {
  embed: SocialEmbed
  href: string
  owner: string
  onClose: () => void
}

const FRAME_PERMISSIONS =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-storage-access-by-user-activation'

const WINDOW_WIDTH = { profile: 'sm:max-w-[500px]', video: 'sm:max-w-3xl' }

const FRAME_SIZE = { profile: 'h-[min(640px,calc(92dvh-5rem))]', video: 'aspect-video' }

export default function SocialWindow({ embed, href, owner, onClose }: SocialWindowProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const { network, shape, src, mayShowNothing } = embed
  const title = `${owner} on ${network}`

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="social-window-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
      className={`social-window mx-0 mb-0 mt-auto w-full max-w-none border-t-[3px] border-fg bg-surface p-0 text-fg backdrop:bg-overlay sm:m-auto sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong ${WINDOW_WIDTH[shape]}`}
    >
      <div className="pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-2 border-b border-line py-2 pl-4 pr-2">
          <h2
            id="social-window-title"
            className="min-w-0 flex-1 font-display font-bold uppercase leading-tight"
          >
            <span className="block truncate text-xl text-fg">{owner}</span>{' '}
            <span className="block text-sm text-fg-muted">on {network}</span>
          </h2>
          <a
            href={href}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border border-line-strong px-3 text-sm font-medium text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
          >
            Open in new tab
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center text-fg-muted transition-colors hover:text-fg"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className={`relative ${FRAME_SIZE[shape]} ${isLoaded && mayShowNothing ? 'bg-white' : ''}`}>
          {isLoaded ? null : (
            <p className="absolute inset-0 m-auto h-fit px-5 text-center text-base text-fg-muted">
              Loading {network}…
            </p>
          )}
          {isLoaded && mayShowNothing ? (
            <p className="absolute inset-x-0 top-0 flex h-32 items-center justify-center overflow-hidden px-5 text-center text-base leading-snug text-black">
              If this is empty, {network} does not show this profile here. Use “Open in new tab” to see it.
            </p>
          ) : null}
          <iframe
            src={src}
            title={title}
            sandbox={FRAME_PERMISSIONS}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            onLoad={() => setIsLoaded(true)}
            className="relative block h-full w-full border-0 [color-scheme:light]"
          />
        </div>
      </div>
    </dialog>
  )
}
