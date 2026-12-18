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
      <span className={`font-sans font-medium normal-case text-fg-subtle ${block} ${stacked ? 'text-[0.5em] leading-[1.4]' : 'text-[0.7em]'}`}>vs</span>{' '}
      <span className={`duet-2 ${block}`}>{sides[1]}</span>
    </span>
  )
}
