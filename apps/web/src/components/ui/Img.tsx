type ImgBase = {
  src: string
  width: number
  height: number
  className?: string
  priority?: boolean
  eager?: boolean
  title?: string
}

type ImgProps = ImgBase & ({ alt: string; decorative?: never } | { decorative: true; alt?: never })

export function Img({ src, alt, width, height, className, priority, eager, decorative, title }: ImgProps) {
  const lazy = !priority && !eager
  return (
    <img
      src={src}
      alt={decorative ? '' : alt}
      width={width}
      height={height}
      className={className}
      title={title}
      loading={lazy ? 'lazy' : undefined}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
    />
  )
}
