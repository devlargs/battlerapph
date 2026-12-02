
const BAR_COUNT = 64

function hash(seed: string, salt: number): number {
  let h = 2166136261 ^ salt
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return ((h >>> 0) % 1000) / 1000
}

export function waveformBars(seed: string, count = BAR_COUNT): number[] {
  return Array.from({ length: count }, (_, i) => {
    const swell = Math.sin((i / count) * Math.PI * 2.2) * 0.28 + 0.5
    const detail = hash(seed, i) * 0.55
    return Math.min(1, Math.max(0.12, swell * 0.7 + detail))
  })
}

interface WaveformProps {
  seed: string
  className?: string
  bars?: number
  label?: string
}

export default function Waveform({
  seed,
  className = '',
  bars = BAR_COUNT,
  label,
}: WaveformProps) {
  const values = waveformBars(seed, bars)
  const gap = 0.35
  const barWidth = (100 - gap * (bars - 1)) / bars

  return (
    <svg
      viewBox="0 0 100 24"
      preserveAspectRatio="none"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {values.map((v, i) => {
        const h = v * 24
        return (
          <rect
            key={i}
            x={i * (barWidth + gap)}
            y={(24 - h) / 2}
            width={barWidth}
            height={h}
            fill="currentColor"
          />
        )
      })}
    </svg>
  )
}
