import { splitMatchup } from '#/lib/matchup'

export default function Matchup({
  name,
  stacked = false,
  className = '',
}: {
  name: string
  stacked?: boolean
  className?: string
}) {
  const sides = splitMatchup(name)
  if (!sides) return <span className={className}>{name}</span>

  const block = stacked ? 'block' : ''
  return (
    <span className={className}>
      <span className={`duet-1 ${block}`}>{sides[0]}</span>{' '}
      <span className={`text-accent-2 ${block} ${stacked ? 'text-[0.6em] leading-[1.3]' : ''}`}>vs</span>{' '}
      <span className={`duet-2 ${block}`}>{sides[1]}</span>
    </span>
  )
}
