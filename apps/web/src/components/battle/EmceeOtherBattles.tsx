import { Link } from '@tanstack/react-router'
import type { EmceeBattlesView } from '#/lib/battle-view'

export function EmceeOtherBattles({
  list,
  actionClassName,
}: {
  list: EmceeBattlesView
  actionClassName: string
}) {
  return (
    <section>
      <div className="section-head">
        <h2 className="min-w-0 [overflow-wrap:anywhere]">More from {list.emceeName}</h2>
        <Link
          to="/emcees/$emceeId"
          params={{ emceeId: list.emceeId }}
          className={actionClassName}
        >
          All battles <span aria-hidden="true">→</span>
          <span className="sr-only">of {list.emceeName}</span>
        </Link>
      </div>
      <ul className="rows border-y border-line">
        {list.battles.map((battle) => (
          <li key={battle.id} className="fixture sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0">
              <Link
                to="/battles/$battleId"
                params={{ battleId: battle.id }}
                className="stretched font-display text-lg font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]"
              >
                {battle.title}
              </Link>
              {battle.heldAt ? (
                <p className="mt-0.5 text-sm text-fg-muted">{battle.heldAt}</p>
              ) : null}
            </div>
            {battle.views > 0 ? (
              <p className="tnum text-sm text-fg-muted sm:whitespace-nowrap sm:text-right">
                {battle.views.toLocaleString('en-US')} views
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}
