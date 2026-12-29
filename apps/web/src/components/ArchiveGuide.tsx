import type { ReactNode } from 'react'
import { Link, type LinkProps } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  LOCATIONS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from '#/lib/list-search-params'

type Destination = { label: string; to: LinkProps['to']; search?: LinkProps['search'] }

const LEAGUES: Destination[] = [{ label: 'Philippine battle leagues', to: '/leagues' }]

const LYRICS: Destination[] = [
  { label: 'Battles with lyrics', to: '/battles', search: BATTLES_SEARCH_DEFAULTS },
]

const EMCEES: Destination[] = [
  { label: 'Emcee profiles', to: '/emcees', search: EMCEES_SEARCH_DEFAULTS },
]

const EVENTS: Destination[] = [
  { label: 'Event line-ups', to: '/events', search: EVENTS_SEARCH_DEFAULTS },
  { label: 'Venues by region', to: '/locations', search: LOCATIONS_SEARCH_DEFAULTS },
  { label: 'Tournament brackets', to: '/tournaments', search: TOURNAMENTS_SEARCH_DEFAULTS },
]

const ARCHIVE: Destination[] = [
  { label: 'How the archive is made', to: '/about' },
  { label: 'Report a missing battle', to: '/contact' },
]

const TOPIC_TEXT = 'mt-3 max-w-measure space-y-3 text-base leading-relaxed text-fg-muted'

function Turn({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p
      className={`max-w-[42ch] self-start border-l-[6px] pl-3 font-display text-2xl font-semibold normal-case leading-snug text-fg sm:pl-4 sm:text-3xl ${className}`}
    >
      {children}
    </p>
  )
}

function Destinations({ items }: { items: Destination[] }) {
  return (
    <ul className="rows mt-5 border-y border-line">
      {items.map((item) => (
        <li key={item.label}>
          <Link
            to={item.to}
            search={item.search}
            className="group flex min-h-12 items-center justify-between gap-3 whitespace-nowrap font-display text-lg font-semibold uppercase tracking-[0.04em] text-fg transition-colors hover:text-accent active:text-accent-hover sm:text-xl"
          >
            {item.label}
            <ArrowRight
              className="h-4 w-4 shrink-0 text-fg-subtle transition-colors group-hover:text-accent"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Topic({ heading, lead = false, children }: { heading: string; lead?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3
        className={`font-display font-bold uppercase leading-none text-fg ${lead ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}
      >
        {heading}
      </h3>
      {children}
    </div>
  )
}

export default function ArchiveGuide() {
  return (
    <section className="pt-12 sm:pt-16">
      <div className="section-head">
        <h2>Inside the archive</h2>
      </div>

      <h3 className="pt-4 font-display text-display-s font-extrabold uppercase leading-none text-fg sm:pt-6">
        What a rap battle is
      </h3>
      <div className="mt-6 grid gap-y-6 sm:mt-8 sm:gap-y-8 lg:grid-cols-12 lg:gap-x-12">
        <Turn className="border-mc-1 lg:col-span-7">
          Two emcees, or two teams, take turns performing verses written for one opponent.
        </Turn>
        <Turn className="border-mc-2 sm:ml-16 lg:col-span-7 lg:col-start-6 lg:ml-0">
          There is usually no beat, so every word has to land by itself: the punchlines, the
          wordplay, the jokes and the personal shots.
        </Turn>
        <Turn className="border-line-strong lg:col-span-7">
          In a judged battle, a panel then votes for the winner.
        </Turn>
        <div className="min-w-0 lg:col-span-5">
          <p className="max-w-measure text-base leading-relaxed text-fg-muted">
            The archive covers battle leagues across the Philippines, FlipTop and Motus among them.
            Each league has a page with its own events, emcees and most viewed battles.
          </p>
          <Destinations items={LEAGUES} />
        </div>
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-12 border-t border-line-strong pt-10 sm:mt-16 lg:grid-cols-12">
        <div className="min-w-0 space-y-12 lg:col-span-7">
          <Topic heading="Read the lyrics" lead>
            <div className={TOPIC_TEXT}>
              <p>
                Open a battle to read it round by round, with the emcee named beside their verses.
                In watch mode the transcript follows the video, and choosing a line jumps to the
                moment it was said.
              </p>
              <p>
                Rhymes can be <mark>highlighted</mark>, and listeners add notes that explain a
                reference or a double meaning. Not every battle has a transcript yet. One without
                still lists its emcees and event.
              </p>
            </div>
            <Destinations items={LYRICS} />
          </Topic>

          <Topic heading="Correct a mistake">
            <p className={TOPIC_TEXT}>
              Transcripts are written from each battle’s video, and some start as an automatic
              draft, so a word can be misheard or a line credited to the wrong emcee. Signed-in
              listeners can suggest a fix for any line, and an admin reviews it before the page
              changes. Reading and searching need no account.
            </p>
          </Topic>
        </div>

        <div className="min-w-0 space-y-12 lg:col-span-5">
          <Topic heading="Follow an emcee">
            <p className={TOPIC_TEXT}>
              A profile gathers that person’s battles in one place: who they faced, at which event,
              and how it ended when a result is on record. Browse the most viewed names first, or go
              through the list by letter.
            </p>
            <Destinations items={EMCEES} />
          </Topic>

          <Topic heading="Go back to an event">
            <p className={TOPIC_TEXT}>
              A line-up shows every battle on file for a card, with the date and the place. Brackets
              show who met whom on the way to the final. If you have not watched yet, turn on Hide
              results in your preferences and winners stay hidden.
            </p>
            <Destinations items={EVENTS} />
          </Topic>
        </div>
      </div>

      <div className="mt-12 grid gap-x-12 border-t border-line-strong pt-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <Topic heading="Who runs it">
            <p className={TOPIC_TEXT}>
              Battle Rap PH is independent and non-commercial, and does not speak for any league or
              emcee.
            </p>
          </Topic>
        </div>
        <div className="min-w-0 lg:col-span-5 lg:-mt-5">
          <Destinations items={ARCHIVE} />
        </div>
      </div>
    </section>
  )
}
