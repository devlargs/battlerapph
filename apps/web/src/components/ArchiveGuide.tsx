import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { TEXT_PAGE_LINK } from '#/components/TextPage'
import {
  BATTLES_SEARCH_DEFAULTS,
  EMCEES_SEARCH_DEFAULTS,
  EVENTS_SEARCH_DEFAULTS,
  LOCATIONS_SEARCH_DEFAULTS,
  TOURNAMENTS_SEARCH_DEFAULTS,
} from '#/lib/list-search-params'

function Topic({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h3 className="font-display text-xl font-bold uppercase leading-tight text-fg sm:text-2xl">{heading}</h3>
      <div className="mt-3 max-w-measure space-y-3 text-base leading-relaxed text-fg-muted">{children}</div>
    </div>
  )
}

export default function ArchiveGuide() {
  return (
    <section className="pt-12 sm:pt-16">
      <div className="section-head">
        <h2>Inside the archive</h2>
      </div>

      <div className="grid gap-x-12 gap-y-10 pt-6 md:grid-cols-2">
        <Topic heading="What a rap battle is">
          <p>
            Two emcees, or two teams, take turns performing verses written for one opponent. There is
            usually no beat, so every word has to land by itself: the punchlines, the wordplay, the
            jokes and the personal shots. In a judged battle, a panel then votes for the winner.
          </p>
          <p>
            The archive covers{' '}
            <Link to="/leagues" className={TEXT_PAGE_LINK}>Philippine battle leagues</Link>, FlipTop
            and Motus among them. Each league has a page with its own events, emcees and most viewed
            battles.
          </p>
        </Topic>

        <Topic heading="Read the lyrics">
          <p>
            Open one of the{' '}
            <Link to="/battles" search={BATTLES_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>battles with lyrics</Link>{' '}
            to read it round by round, with the emcee named beside their verses. In watch mode the
            transcript follows the video, and choosing a line jumps to the moment it was said.
          </p>
          <p>
            Rhymes can be highlighted, and listeners add notes that explain a reference or a double
            meaning. Not every battle has a transcript yet. One without still lists its emcees and
            event.
          </p>
        </Topic>

        <Topic heading="Follow an emcee">
          <p>
            Every one of the{' '}
            <Link to="/emcees" search={EMCEES_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>emcee profiles</Link>{' '}
            gathers that person’s battles in one place: who they faced, at which event, and how it
            ended when a result is on record. Browse the most viewed names first, or go through the
            list by letter.
          </p>
        </Topic>

        <Topic heading="Go back to an event">
          <p>
            The{' '}
            <Link to="/events" search={EVENTS_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>event line-ups</Link>{' '}
            show every battle on file for a card, with the date and the place. You can also start from
            the{' '}
            <Link to="/locations" search={LOCATIONS_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>venues by region</Link>, or
            follow the{' '}
            <Link to="/tournaments" search={TOURNAMENTS_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>tournament brackets</Link>{' '}
            to see who met whom on the way to the final. If you have not watched yet, turn on Hide
            results in your preferences and winners stay hidden.
          </p>
        </Topic>

        <Topic heading="Correct a mistake">
          <p>
            Transcripts are written from each battle’s video, and some start as an automatic draft, so
            a word can be misheard or a line credited to the wrong emcee. Signed-in listeners can
            suggest a fix for any line, and an admin reviews it before the page changes. Reading and
            searching need no account.
          </p>
        </Topic>

        <Topic heading="Who runs it">
          <p>
            Battle Rap PH is independent and non-commercial, and does not speak for any league or
            emcee. Read more{' '}
            <Link to="/about" className={TEXT_PAGE_LINK}>about how the archive is made</Link>, or{' '}
            <Link to="/contact" className={TEXT_PAGE_LINK}>tell the admins about a missing battle</Link>.
          </p>
        </Topic>
      </div>
    </section>
  )
}
