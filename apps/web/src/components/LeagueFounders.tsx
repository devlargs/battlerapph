import { Link } from '@tanstack/react-router'
import { User } from 'lucide-react'
import { emceePath, type LeagueFounder } from '@battlerapph/data'
import { OfficialLinks } from '#/components/social/OfficialLinks'
import { Img } from '#/components/ui/Img'
import { emceeFullName } from '#/lib/seo/page-snippets'

const FEATURED = {
  item: 'flex min-w-0 flex-1 gap-4 md:flex-col lg:flex-row lg:gap-6',
  portrait: 'aspect-[4/5] w-28 self-start sm:w-40 md:aspect-square md:w-full lg:aspect-auto lg:min-h-52 lg:w-48 lg:self-stretch xl:w-72',
  details: 'min-w-0 lg:flex lg:flex-1 lg:flex-col',
  name: 'text-4xl lg:text-3xl xl:text-4xl',
  links: 'mt-1 md:max-w-48 lg:mt-auto lg:flex-col',
}

const LISTED = {
  item: 'flex min-w-0 gap-4',
  portrait: 'h-20 w-20',
  details: 'min-w-0',
  name: 'text-2xl',
  links: '',
}

function Founder({ founder, layout }: { founder: LeagueFounder; layout: typeof FEATURED }) {
  const realName = emceeFullName(founder)
  return (
    <li className={layout.item}>
      <span className={`relative shrink-0 overflow-hidden border border-line bg-bg-inset ${layout.portrait}`}>
        {founder.image ? (
          <Img
            src={founder.image}
            alt={founder.alias}
            width={400}
            height={500}
            eager
            className="absolute inset-0 h-full w-full object-cover object-[50%_10%]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center">
            <User className="h-8 w-8 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </span>
      <div className={layout.details}>
        <h3
          className={`font-display font-bold uppercase leading-none text-fg [overflow-wrap:anywhere] ${layout.name}`}
        >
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
        {realName ? <p className="mt-1 text-sm text-fg-muted">{realName}</p> : null}
        <OfficialLinks source={founder} owner={founder.alias} className={layout.links} />
      </div>
    </li>
  )
}

export function LeagueFounders({ founders }: { founders: LeagueFounder[] }) {
  if (founders.length === 0) return null

  const layout = founders.length === 1 ? FEATURED : LISTED

  return (
    <section
      aria-labelledby="league-founders"
      className="flex min-w-0 flex-col border-t border-line pt-4 md:border-t-0 md:pt-0"
    >
      <h2 id="league-founders" className="label">
        {founders.length === 1 ? 'Founder' : 'Founders'}
      </h2>
      <ul className="mt-3 flex flex-1 flex-col gap-6">
        {founders.map((founder) => (
          <Founder key={founder._id} founder={founder} layout={layout} />
        ))}
      </ul>
    </section>
  )
}
