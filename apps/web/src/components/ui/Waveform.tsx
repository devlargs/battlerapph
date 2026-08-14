/**
 * The house mark: an audio waveform.
 *
 * The whole product is timestamped bars synced to video, so a waveform is the
 * one graphic that actually says what this site is — as opposed to decoration
 * bolted on to look modern.
 *
 * Bar heights are derived from a seed string via a small deterministic hash,
 * never Math.random. That matters twice over: the server and the client must
 * produce identical markup or hydration fails, and a given battle should draw
 * the same waveform on every visit rather than flickering into a new shape.
 */

const BAR_COUNT = 64

/** xorshift-ish integer hash — stable across environments, no dependencies. */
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
    // Two octaves keeps it reading as audio rather than as noise: a slow
    // swell across the width, plus per-bar variation on top.
    const swell = Math.sin((i / count) * Math.PI * 2.2) * 0.28 + 0.5
    const detail = hash(seed, i) * 0.55
    return Math.min(1, Math.max(0.12, swell * 0.7 + detail))
  })
}

interface WaveformProps {
  /** Any stable string — a battle id, a section name. Drives the shape. */
  seed: string
  className?: string
  bars?: number
  /** Decorative by default; give it a label only if it conveys meaning. */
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
