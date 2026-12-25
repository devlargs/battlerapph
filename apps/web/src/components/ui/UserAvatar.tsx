import { useState } from 'react'
import { Img } from '#/components/ui/Img'

type UserAvatarProps = {
  image: string | null
  initials: string
}

const FRAME =
  'flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full transition-[box-shadow,background-color,color] duration-[--dur-fast] ease-out group-hover:ring-2 group-hover:ring-accent group-active:ring-accent-hover'

export function UserAvatar({ image, initials }: UserAvatarProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null)

  if (image && image !== failedImage) {
    return (
      <span className={`${FRAME} bg-bg-inset`}>
        <Img
          src={image}
          decorative
          width={36}
          height={36}
          eager
          className="h-full w-full object-cover"
          onError={() => setFailedImage(image)}
        />
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`${FRAME} bg-fg font-display text-base font-bold leading-none text-fg-inverse group-hover:bg-accent group-hover:text-accent-fg`}
    >
      {initials}
    </span>
  )
}
