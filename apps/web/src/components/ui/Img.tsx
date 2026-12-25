type ImgBase = {
  src: string
  srcSet?: string
  sizes?: string
  width: number
  height: number
  className?: string
  priority?: boolean
  eager?: boolean
  title?: string
  onLoad?: () => void
  onError?: () => void
}

type ImgProps = ImgBase & ({ alt: string; decorative?: never } | { decorative: true; alt?: never })

export function Img({ src, srcSet, sizes, alt, width, height, className, priority, eager, decorative, title, onLoad, onError }: ImgProps) {
  const lazy = !priority && !eager
  return (
    <img
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      src={src}
      alt={decorative ? '' : alt}
      width={width}
      height={height}
      className={className}
      title={title}
      onLoad={onLoad}
      onError={onError}
      loading={lazy ? 'lazy' : undefined}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
    />
  )
}
