import { Link } from '@tanstack/react-router'
import { ArrowRight, Trophy, User } from 'lucide-react'
import type { TournamentEmcee } from '@battlerapph/data'
import { Img } from '#/components/ui/Img'

function ChampionPlate({ emcee }: { emcee: TournamentEmcee }) {
  return (
    <Link
      to="/emcees/$emceeId"
      params={{ emceeId: emcee.slug ?? emcee._id }}
      className="group flex min-w-0 max-w-md flex-1 basis-64 items-stretch border border-line-strong bg-surface text-fg transition-colors duration-[--dur-fast] ease-out hover:border-accent hover:bg-accent hover:text-accent-fg active:translate-y-px"
    >
      <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden bg-bg-inset sm:h-24 sm:w-24">
        {emcee.image ? (
          <Img
            src={emcee.faceImage ?? emcee.image}
            decorative
            width={96}
            height={96}
            className="h-full w-full object-cover"
          />
        ) : (
          <User className="h-9 w-9 text-fg-subtle" aria-hidden="true" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-2 px-4 py-3">
        <span className="label flex items-center gap-1.5 transition-colors duration-[--dur-fast] ease-out group-hover:text-accent-fg">
          <Trophy
            className="h-3.5 w-3.5 shrink-0 text-accent group-hover:text-accent-fg"
            aria-hidden="true"
          />
          Champion
        </span>{' '}
        <span className="font-display text-3xl font-bold uppercase leading-[0.9] sm:text-4xl sm:leading-[0.9]">
          {emcee.alias}
        </span>
      </span>
      <ArrowRight
        className="mr-4 h-5 w-5 shrink-0 self-center text-fg-muted transition-colors duration-[--dur-fast] ease-out group-hover:text-accent-fg"
        aria-hidden="true"
      />
    </Link>
  )
}

export default function ChampionPlates({
  emcees,
  className = '',
}: {
  emcees: TournamentEmcee[]
  className?: string
}) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {emcees.map((emcee) => (
        <ChampionPlate key={emcee._id} emcee={emcee} />
      ))}
    </div>
  )
}
