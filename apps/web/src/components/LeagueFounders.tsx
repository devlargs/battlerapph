import { Link } from '@tanstack/react-router'
import { User } from 'lucide-react'
import { emceePath, type LeagueFounder } from '@battlerapph/data'
import { OfficialLinks } from '#/components/social/OfficialLinks'
import { Img } from '#/components/ui/Img'
import { emceeFullName } from '#/lib/seo/page-snippets'

function Founder({ founder }: { founder: LeagueFounder }) {
  const realName = emceeFullName(founder)
  return (
    <li className="flex min-w-0 items-start gap-4">
      <span className="h-20 w-20 shrink-0 overflow-hidden border border-line bg-bg-inset">
        {founder.image ? (
          <Img
            src={founder.image}
            alt={founder.alias}
            width={80}
            height={80}
            eager
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <User className="h-8 w-8 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </span>
      <div className="min-w-0">
        <h3 className="font-display text-2xl font-bold uppercase leading-none text-fg [overflow-wrap:anywhere]">
          {founder.emcee ? (
            <Link
              to={emceePath(founder.emcee)}
              className="wiki inline-flex min-h-11 items-center hover:text-accent"
            >
              {founder.alias}
            </Link>
          ) : (
            <span className="inline-flex min-h-11 items-center">{founder.alias}</span>
          )}
        </h3>
        {realName ? <p className="text-sm text-fg-muted">{realName}</p> : null}
        <OfficialLinks source={founder} owner={founder.alias} />
      </div>
    </li>
  )
}

export function LeagueFounders({ founders }: { founders: LeagueFounder[] }) {
  if (founders.length === 0) return null

  return (
    <section aria-labelledby="league-founders" className="mt-8 border-t border-line pt-4">
      <h2 id="league-founders" className="label">
        {founders.length === 1 ? 'Founder' : 'Founders'}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-x-16 gap-y-6">
        {founders.map((founder) => (
          <Founder key={founder._id} founder={founder} />
        ))}
      </ul>
    </section>
  )
}
