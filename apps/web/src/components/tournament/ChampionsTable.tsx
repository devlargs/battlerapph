import { Link } from '@tanstack/react-router'
import type { TournamentEmcee, TournamentHit } from '@battlerapph/data'
import { tournamentPath } from '@battlerapph/data'
import { tournamentYear } from '#/lib/seo/page-snippets'

const HEAD_CLASS = 'label pb-2 pr-2 text-left sm:pr-3 align-bottom last:pr-0'

const CELL_CLASS = 'border-t border-line pr-2 sm:pr-3 align-baseline last:pr-0'

const LINK_CLASS =
  'block w-fit py-2.5 underline decoration-line-strong underline-offset-4 transition-colors duration-[--dur-fast] ease-out hover:text-accent hover:decoration-accent'

function EmceeNames({
  emcees,
  hidden,
  className = '',
}: {
  emcees: TournamentEmcee[] | null | undefined
  hidden: boolean
  className?: string
}) {
  if (!emcees?.length) return <span className="text-fg-subtle">—</span>
  if (hidden) return <span className="block py-2.5 text-fg-muted">Hidden</span>
  return (
    <span className="result-line flex flex-wrap gap-x-3">
      {emcees.map((emcee) => (
        <Link
          key={emcee._id}
          to="/emcees/$emceeId"
          params={{ emceeId: emcee.slug ?? emcee._id }}
          className={`${LINK_CLASS} ${className}`}
        >
          {emcee.alias}
        </Link>
      ))}
    </span>
  )
}

export default function ChampionsTable({
  tournaments,
  hidden,
}: {
  tournaments: TournamentHit[]
  hidden: boolean
}) {
  const decided = tournaments.filter((tournament) => tournament.champion?.length)
  if (decided.length === 0) return null
  return (
    <section aria-labelledby="champions-heading" className="mb-10 sm:mb-14">
      <div className="section-head">
        <h2 id="champions-heading">Champions by year</h2>
      </div>
      <table className="w-full table-fixed border-b border-line text-sm text-fg sm:text-base">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD_CLASS} w-11 sm:w-24`}>
              Year
            </th>
            <th scope="col" className={`${HEAD_CLASS} w-[36%] sm:w-auto`}>
              Tournament
            </th>
            <th scope="col" className={HEAD_CLASS}>
              Champion
            </th>
            <th scope="col" className={HEAD_CLASS}>
              Runner-up
            </th>
          </tr>
        </thead>
        <tbody>
          {decided.map((tournament) => (
            <tr key={tournament._id} className="transition-colors duration-[--dur-fast] hover:bg-surface">
              <td className={`${CELL_CLASS} tnum text-fg-muted`}>{tournamentYear(tournament) ?? '—'}</td>
              <th scope="row" className={`${CELL_CLASS} text-left font-normal [overflow-wrap:anywhere]`}>
                <Link to={tournamentPath(tournament)} className={LINK_CLASS}>
                  {tournament.name}
                </Link>
              </th>
              <td className={`${CELL_CLASS} [overflow-wrap:anywhere]`}>
                <EmceeNames emcees={tournament.champion} hidden={hidden} className="font-semibold" />
              </td>
              <td className={`${CELL_CLASS} [overflow-wrap:anywhere]`}>
                <EmceeNames emcees={tournament.runnerUp} hidden={hidden} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
