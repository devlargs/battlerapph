import { type ReactNode, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ImageIcon, Trophy } from 'lucide-react'
import {
  leagueHandle,
  battlePath,
  DataError,
  eventPath,
  tournamentPath,
  type BattleHit,
  type EventHit,
  type LeagueDetail as League,
  type TournamentHit,
} from '@battlerapph/data'
import { EventDate } from '#/components/ui/EventDate'
import { battleTypeLabel, youtubeThumbnailUrl } from '@battlerapph/utils'
import { SuggestFactsCorrectionDialog } from '#/components/battle/SuggestFactsCorrectionDialog'
import { LeagueFounders } from '#/components/LeagueFounders'
import { OfficialLinks } from '#/components/social/OfficialLinks'
import ChampionPictures from '#/components/tournament/ChampionPictures'
import { LastUpdatedBy } from '#/components/ui/LastUpdatedBy'
import { Img } from '#/components/ui/Img'
import { SuggestCorrectionButton } from '#/components/ui/SuggestCorrectionButton'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { useHideResults } from '#/hooks/use-hide-results'
import { useLeagueDetail } from '#/hooks/use-leagues'
import { leagueFactChoices } from '#/lib/league-facts'
import {
  BATTLES_SEARCH_DEFAULTS,
  type BattlesSearch,
  EMCEES_SEARCH_DEFAULTS,
  type EmceesSearch,
  EVENTS_SEARCH_DEFAULTS,
  type EventsSearch,
  TOURNAMENTS_SEARCH_DEFAULTS,
  type TournamentsSearch,
} from '#/lib/list-search-params'
import { championText } from '#/lib/tournament-view'

const WITH_FOUNDERS_GRID =
  'md:grid-cols-[minmax(0,1fr)_14rem] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12'

const MORE_LINK = 'wiki inline-flex min-h-11 items-center text-sm text-fg-muted'

type CountList =
  | { to: '/events'; search: EventsSearch }
  | { to: '/battles'; search: BattlesSearch }
  | { to: '/emcees'; search: EmceesSearch }
  | { to: '/tournaments'; search: TournamentsSearch }

function Count({ label, value, list }: { label: string; value: number | null; list: CountList }) {
  const text = value?.toLocaleString('en-US') ?? '—'
  return (
    <div className="group relative flex min-w-0 flex-col-reverse justify-end gap-2 bg-bg py-4 pr-3">
      <dt className="label">
        <span className={value ? 'wiki group-hover:text-fg group-hover:decoration-accent' : undefined}>
          {label}
        </span>
      </dt>
      <dd className="score text-3xl text-fg sm:text-4xl">
        {value ? (
          <Link
            {...list}
            aria-label={`${text} ${label.toLowerCase()}`}
            className="stretched transition-colors duration-[--dur-fast] group-hover:text-accent"
          >
            {text}
          </Link>
        ) : (
          text
        )}
      </dd>
    </div>
  )
}

function LeagueHeader({
  league,
  tournamentCount,
  onCorrect,
}: {
  league: League
  tournamentCount: number | null
  onCorrect: () => void
}) {
  const hasFounders = league.founderProfiles.length > 0

  return (
    <header className="border-b-[3px] border-fg">
      <div className="shell pt-4">
        <nav aria-label="Breadcrumb">
          <ol className="label flex min-h-11 items-center gap-2 text-fg-muted">
            <li>
              <Link to="/" className="inline-flex min-h-11 items-center transition-colors hover:text-fg">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/leagues" className="inline-flex min-h-11 items-center transition-colors hover:text-fg">
                Leagues
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="min-w-0 truncate text-fg">
              {league.name}
            </li>
          </ol>
        </nav>

        <div className={`mt-4 grid gap-8 ${hasFounders ? WITH_FOUNDERS_GRID : ''}`}>
          <div className={hasFounders ? 'min-w-0' : 'grid min-w-0 gap-4 lg:grid-cols-[repeat(2,minmax(0,1fr))] lg:gap-12'}>
            <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3 self-start">
              {league.image ? (
                <Img
                  src={league.image}
                  alt={`${league.name} logo`}
                  width={155}
                  height={70}
                  priority
                  className="h-auto max-h-20 w-auto max-w-full border border-line object-contain"
                />
              ) : null}
              <h1 className="min-w-0 font-display text-display font-extrabold text-fg [overflow-wrap:anywhere]">
                {league.name}
              </h1>
            </div>

            <div className={hasFounders ? 'mt-5 min-w-0' : 'min-w-0'}>
              {league.about ? (
                <p className="max-w-measure text-base leading-relaxed text-fg-muted">{league.about}</p>
              ) : null}
              <div className="mt-3 flex max-w-measure flex-wrap items-center justify-between gap-x-8">
                <OfficialLinks source={league} owner={league.name} />
                <SuggestCorrectionButton onClick={onCorrect} />
              </div>
            </div>
          </div>

          <LeagueFounders founders={league.founderProfiles} />
        </div>

        <dl className="mt-8 grid grid-cols-2 border-t border-line sm:grid-cols-4">
          <Count
            label="Events"
            value={league.eventCount}
            list={{ to: '/events', search: { ...EVENTS_SEARCH_DEFAULTS, league: leagueHandle(league) } }}
          />
          <Count
            label="Battles"
            value={league.battleCount}
            list={{ to: '/battles', search: { ...BATTLES_SEARCH_DEFAULTS, league: leagueHandle(league) } }}
          />
          <Count
            label="Emcees"
            value={league.emceeCount}
            list={{ to: '/emcees', search: { ...EMCEES_SEARCH_DEFAULTS, league: leagueHandle(league) } }}
          />
          <Count
            label="Tournaments"
            value={tournamentCount}
            list={{ to: '/tournaments', search: { ...TOURNAMENTS_SEARCH_DEFAULTS, league: leagueHandle(league) } }}
          />
        </dl>
      </div>
    </header>
  )
}

function Section({
  title,
  more,
  children,
}: {
  title: string
  more: ReactNode
  children: ReactNode
}) {
  return (
    <section className="min-w-0">
      <div className="section-head">
        <h2>{title}</h2>
      </div>
      {children}
      <div className="mt-2">{more}</div>
    </section>
  )
}

function BattleRow({ battle }: { battle: BattleHit }) {
  const thumbnail = battle.youtubeId ? youtubeThumbnailUrl(battle.youtubeId) : null
  return (
    <li className="fixture grid-cols-[6rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)_auto]">
      <div className="aspect-video overflow-hidden bg-bg-inset bg-[image:var(--hatch)]">
        {thumbnail ? (
          <Img
            src={thumbnail}
            alt={`${battle.name} thumbnail`}
            width={320}
            height={180}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-5 w-5 text-fg-subtle" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
          <Link to={battlePath(battle)} className="stretched hover:text-accent">
            {battle.name}
          </Link>
        </h3>
        {battle.eventId && battle.eventName ? (
          <p className="mt-2 overflow-x-clip text-ellipsis whitespace-nowrap text-sm text-fg-muted">
            <Link
              to="/events/$eventId"
              params={{ eventId: battle.eventSlug ?? battle.eventId }}
              className="over-stretched wiki"
            >
              {battle.eventName}
            </Link>
          </p>
        ) : null}
      </div>
      <p className="col-start-2 whitespace-nowrap text-sm text-fg-muted sm:col-start-auto sm:text-right">
        {battle.youtubeId ? (
          <>
            <span className="score text-xl text-fg">
              {(battle.youtubeViews ?? 0).toLocaleString('en-US')}
            </span>{' '}
            views
          </>
        ) : (
          'No video yet'
        )}
      </p>
    </li>
  )
}

function EventRow({ event }: { event: EventHit }) {
  return (
    <li className="fixture">
      <h3 className="min-w-0 font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
        <Link to={eventPath(event)} className="stretched hover:text-accent">
          {event.name}
        </Link>
      </h3>
      <p className="tnum text-sm text-fg-muted">
        <EventDate value={event.date} fallback="Date not recorded" />
      </p>
    </li>
  )
}

function TournamentRow({ tournament, hidden }: { tournament: TournamentHit; hidden: boolean }) {
  return (
    <li className="fixture grid-cols-[minmax(0,1fr)_minmax(0,1fr)] border-b border-line">
      <div className="min-w-0">
        <h3 className="font-display text-xl font-bold uppercase leading-tight text-fg [overflow-wrap:anywhere]">
          <Link to={tournamentPath(tournament)} className="stretched hover:text-accent">
            {tournament.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-fg-muted">
          {battleTypeLabel(tournament.type)} · {tournament.size} entrants
        </p>
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        {tournament.champion && !hidden ? (
          <ChampionPictures emcees={tournament.champion} size="md" />
        ) : null}
        <div className="min-w-0">
          <p className="label flex items-center gap-1.5">
            <Trophy className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
            Champion
          </p>
          <p className="mt-1 truncate font-display text-lg font-bold uppercase leading-none text-fg">
            {championText(tournament, hidden)}
          </p>
        </div>
      </div>
    </li>
  )
}

export default function LeagueDetail({ leagueId }: { leagueId: string }) {
  const { league, tournaments, isLoading, isError, error } = useLeagueDetail(leagueId)
  const { hideResults } = useHideResults()
  const [isCorrecting, setIsCorrecting] = useState(false)

  if (isLoading) {
    return (
      <div className="shell py-10">
        <LoadingRows rows={6} height="h-20" />
      </div>
    )
  }

  if (isError || !league) {
    return (
      <div className="shell py-16">
        {isError ? (
          <ErrorState
            title="Could not load this league"
            message={error instanceof DataError || error instanceof Error ? error.message : ''}
          />
        ) : (
          <EmptyState
            title="League not found"
            hint="This league is not in the archive, or the link is out of date."
          />
        )}
      </div>
    )
  }

  const tournamentCount = tournaments?.length ?? null

  return (
    <div className="pb-16">
      <LeagueHeader
        league={league}
        tournamentCount={tournamentCount}
        onCorrect={() => setIsCorrecting(true)}
      />

      {isCorrecting ? (
        <SuggestFactsCorrectionDialog
          page="league"
          pageId={league._id}
          choices={leagueFactChoices(league, tournamentCount)}
          onClose={() => setIsCorrecting(false)}
        />
      ) : null}

      <div className="shell space-y-12 pt-10">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          {league.topBattles.length > 0 ? (
            <Section
              title="Most viewed battles"
              more={
                <Link to="/battles" search={BATTLES_SEARCH_DEFAULTS} className={MORE_LINK}>
                  All battles
                </Link>
              }
            >
              <ul className="rows border-b border-line">
                {league.topBattles.map((battle) => (
                  <BattleRow key={battle._id} battle={battle} />
                ))}
              </ul>
            </Section>
          ) : null}

          {league.latestEvents.length > 0 ? (
            <Section
              title="Latest events"
              more={
                <Link
                  to="/events"
                  search={{ ...EVENTS_SEARCH_DEFAULTS, league: leagueHandle(league) }}
                  className={MORE_LINK}
                >
                  All {league.name} events
                </Link>
              }
            >
              <ul className="rows border-b border-line">
                {league.latestEvents.map((event) => (
                  <EventRow key={event._id} event={event} />
                ))}
              </ul>
            </Section>
          ) : null}
        </div>

        {tournaments?.length ? (
          <Section
            title="Tournaments and champions"
            more={
              <Link to="/tournaments" search={TOURNAMENTS_SEARCH_DEFAULTS} className={MORE_LINK}>
                All tournaments
              </Link>
            }
          >
            <ul className="grid gap-x-12 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
              {tournaments.map((tournament) => (
                <TournamentRow key={tournament._id} tournament={tournament} hidden={hideResults} />
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
      <LastUpdatedBy recordId={league._id} />
    </div>
  )
}
