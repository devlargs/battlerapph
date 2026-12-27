import { lazy, Suspense, useRef, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { PROFILE_FRAME_WIDTH, socialEmbed, type SocialEmbed } from '#/lib/social-embed'

const SocialWindow = lazy(() => import('#/components/social/SocialWindow'))

interface SocialLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'onClick'> {
  href: string
  owner: string
}

function isPlainClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

export function SocialLink({ href, owner, rel = 'noopener noreferrer', children, ...anchorProps }: SocialLinkProps) {
  const [openEmbed, setOpenEmbed] = useState<SocialEmbed | null>(null)
  const linkRef = useRef<HTMLAnchorElement>(null)
  const hasEmbed = socialEmbed(href) !== null

  function openWindow(event: MouseEvent) {
    if (!hasEmbed || !isPlainClick(event)) return
    event.preventDefault()
    setOpenEmbed(socialEmbed(href, Math.min(PROFILE_FRAME_WIDTH, window.innerWidth)))
  }

  function closeWindow() {
    setOpenEmbed(null)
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
        aria-haspopup={hasEmbed ? 'dialog' : undefined}
        onClick={openWindow}
      >
        {children}
      </a>
      {openEmbed ? (
        <Suspense fallback={null}>
          <SocialWindow embed={openEmbed} href={href} owner={owner} onClose={closeWindow} />
        </Suspense>
      ) : null}
    </>
  )
}
