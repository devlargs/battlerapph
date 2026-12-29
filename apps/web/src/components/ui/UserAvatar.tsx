import { useState } from 'react'
import { Img } from '#/components/ui/Img'

type UserAvatarProps = {
  image: string | null
  initials: string
  size?: 'small' | 'large'
}

const FRAME =
  'flex shrink-0 items-center justify-center overflow-hidden rounded-full transition-[box-shadow,background-color,color] duration-[--dur-fast] ease-out group-hover:ring-2 group-hover:ring-accent group-active:ring-accent-hover'

const SIZES = {
  small: { box: 'h-9 w-9', text: 'text-base', pixels: 36 },
  large: { box: 'h-20 w-20', text: 'text-4xl', pixels: 80 },
}

export function UserAvatar({ image, initials, size = 'small' }: UserAvatarProps) {
  const { box, text, pixels } = SIZES[size]
  const [failedImage, setFailedImage] = useState<string | null>(null)

  if (image && image !== failedImage) {
    return (
      <span className={`${FRAME} ${box} bg-bg-inset`}>
        <Img
          src={image}
          decorative
          width={pixels}
          height={pixels}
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
      className={`${FRAME} ${box} ${text} bg-fg font-display font-bold leading-none text-fg-inverse group-hover:bg-accent group-hover:text-accent-fg`}
    >
      {initials}
    </span>
  )
}
