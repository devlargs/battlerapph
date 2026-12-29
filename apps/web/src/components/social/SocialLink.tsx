import { lazy, Suspense, useRef, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { PROFILE_FRAME_WIDTH, socialView, type SocialView } from '#/lib/social-embed'

const SocialWindow = lazy(() => import('#/components/social/SocialWindow'))

interface SocialLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'onClick'> {
  href: string
  owner: string
}

function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

export function SocialLink({ href, owner, rel = 'noopener noreferrer', children, ...anchorProps }: SocialLinkProps) {
  const [openView, setOpenView] = useState<SocialView | null>(null)
  const linkRef = useRef<HTMLAnchorElement>(null)
  const opensWindow = socialView(href) !== null

  function openWindow(event: MouseEvent) {
    if (!opensWindow || !isPlainClick(event)) return
    event.preventDefault()
    setOpenView(socialView(href, Math.min(PROFILE_FRAME_WIDTH, window.innerWidth)))
  }

  function closeWindow() {
    setOpenView(null)
    linkRef.current?.focus()
  }

  return (
    <>
      <a
        {...anchorProps}
        ref={linkRef}
        href={href}
        target="_blank"
        rel={rel}
        aria-haspopup={opensWindow ? 'dialog' : undefined}
        onClick={openWindow}
      >
        {children}
      </a>
      {openView ? (
        <Suspense fallback={null}>
          <SocialWindow view={openView} href={href} owner={owner} onClose={closeWindow} />
        </Suspense>
      ) : null}
    </>
  )
}
