import { useEffect, useRef, useState } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { useSocialFraming } from '#/hooks/useSocialFraming'
import type { SocialEmbed, SocialView } from '#/lib/social-embed'

interface SocialWindowProps {
  view: SocialView
  href: string
  owner: string
  onClose: () => void
}

const FRAME_PERMISSIONS =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation allow-storage-access-by-user-activation'

const WINDOW_WIDTH = { profile: 'sm:max-w-[500px]', video: 'sm:max-w-3xl', website: 'sm:max-w-5xl' }

const FRAME_SIZE = {
  profile: 'h-[min(640px,calc(92dvh-5rem))]',
  video: 'aspect-video',
  website: 'h-[calc(92dvh-5rem)]',
}

const NEW_TAB_CLASS =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border border-line-strong px-3 text-sm font-medium transition-colors duration-[--dur-fast] ease-out active:translate-y-px'

function NewTabLink({ href, className }: { href: string; className: string }) {
  return (
    <a href={href} target="_blank" rel="nofollow noopener noreferrer" className={className}>
      Open in new tab
      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    </a>
  )
}

function SocialFrame({ embed, title }: { embed: SocialEmbed; title: string }) {
  const [isLoaded, setIsLoaded] = useState(false)
  const { network, shape, src } = embed

  return (
    <div className={`relative ${FRAME_SIZE[shape]}`}>
      {isLoaded ? null : (
        <p className="absolute inset-0 m-auto h-fit px-5 text-center text-base text-fg-muted">
          Loading {network}…
        </p>
      )}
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
  )
}

function panelMessage(view: SocialView, isChecking: boolean) {
  if (isChecking) return `Loading ${view.network}…`
  if (view.embed) return `${view.network} shows this page only on ${view.network}.`
  return `${view.network} cannot be shown inside Battle Rap PH.`
}

function SocialPanel({ view, href, isChecking }: { view: SocialView; href: string; isChecking: boolean }) {
  return (
    <div className="flex flex-col items-start gap-5 px-4 py-8">
      <div className="min-w-0 max-w-full">
        <p role="status" className="text-base leading-normal text-fg-muted">
          {panelMessage(view, isChecking)}
        </p>
        <p className="mt-2 break-words text-base font-medium text-fg">{view.address}</p>
      </div>
      <NewTabLink href={href} className={`${NEW_TAB_CLASS} bg-fg text-fg-inverse hover:bg-surface hover:text-fg`} />
    </div>
  )
}

export default function SocialWindow({ view, href, owner, onClose }: SocialWindowProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { network, embed } = view
  const framing = useSocialFraming(embed, href)
  const framedEmbed = framing === 'framed' ? embed : null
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
      className={`social-window mx-0 mb-0 mt-auto w-full max-w-none border-t-[3px] border-fg bg-surface p-0 text-fg backdrop:bg-overlay sm:m-auto sm:border sm:border-t-[3px] sm:border-x-line-strong sm:border-b-line-strong ${WINDOW_WIDTH[embed?.shape ?? 'profile']}`}
    >
      <div className="pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-2 border-b border-line py-2 pl-4 pr-2">
          <h2
            id="social-window-title"
            className="min-w-0 flex-1 font-display font-bold uppercase leading-tight"
          >
            <span className="block truncate text-xl text-fg">{owner}</span>{' '}
            <span className="block truncate text-sm text-fg-muted">on {network}</span>
          </h2>
          {framedEmbed ? (
            <NewTabLink
              href={href}
              className={`${NEW_TAB_CLASS} text-fg hover:border-fg hover:bg-fg hover:text-fg-inverse`}
            />
          ) : null}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center text-fg-muted transition-colors hover:text-fg"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {framedEmbed ? (
          <SocialFrame embed={framedEmbed} title={title} />
        ) : (
          <SocialPanel view={view} href={href} isChecking={framing === 'checking'} />
        )}
      </div>
    </dialog>
  )
}
