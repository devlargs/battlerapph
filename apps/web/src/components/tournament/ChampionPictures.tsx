import { User } from 'lucide-react'
import type { TournamentEmcee } from '@battlerapph/data'
import { Img } from '#/components/ui/Img'

const SIZES = {
  sm: { box: 'h-7 w-7', icon: 'h-3.5 w-3.5' },
  md: { box: 'h-10 w-10', icon: 'h-4 w-4' },
  lg: { box: 'h-14 w-14', icon: 'h-6 w-6' },
  xl: { box: 'h-20 w-20', icon: 'h-8 w-8' },
  '2xl': { box: 'h-28 w-28 lg:h-24 lg:w-24', icon: 'h-9 w-9' },
} as const

export default function ChampionPictures({
  emcees,
  size = 'md',
}: {
  emcees: TournamentEmcee[]
  size?: keyof typeof SIZES
}) {
  const { box, icon } = SIZES[size]
  return (
    <span className="flex shrink-0 -space-x-1.5">
      {emcees.map((emcee) => (
        <span
          key={emcee._id}
          className={`${box} overflow-hidden border border-accent bg-bg-inset`}
          title={emcee.alias}
        >
          {emcee.image ? (
            <Img src={emcee.faceImage ?? emcee.image} alt={emcee.alias} width={48} height={48} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center">
              <User className={`${icon} text-fg-subtle`} aria-hidden="true" />
            </span>
          )}
        </span>
      ))}
    </span>
  )
}
