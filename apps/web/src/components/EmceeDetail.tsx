/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  PenLine,
  User,
} from 'lucide-react'
import { useEmceeBattles, useEmceeDetail } from '#/hooks/use-emcee-detail'
import {
  type AccoladeTournament,
  DataError,
  type EmceeBattle,
  type EmceeBattleOutcome,
  type EmceeRecord,
  emceeBattleFormatType,
  emceeBattleFormats,
  emceeBattleLeagueId,
  emceeBattleOpponents,
  emceeFormatRecords,
  emceeBattleOutcome,
  formatOpponentAliases,
  formatEmceeLocation,
  resolveBattleYoutubeId,
  resolveEmceeImage,
} from '@battlerapph/data'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import { heldSocialLinks } from '#/components/social/social-networks'
import { SocialLink } from '#/components/social/SocialLink'
import { SuggestFactsCorrectionDialog } from '#/components/battle/SuggestFactsCorrectionDialog'
import { SuggestEmceeEditDialog } from '#/components/emcee/SuggestEmceeEditDialog'
import { youtubeCardThumbnailUrl } from '@battlerapph/utils'
import LeagueLink from '#/components/ui/LeagueLink'
import { EMCEES_SEARCH_DEFAULTS } from '#/lib/list-search-params'
import { SuggestCorrectionButton } from '#/components/ui/SuggestCorrectionButton'
import { EventDate } from '#/components/ui/EventDate'
import { LastUpdatedBy } from '#/components/ui/LastUpdatedBy'
import { HiddenResultsNotice } from '#/components/ui/HiddenResultsNotice'
import { Img } from '#/components/ui/Img'
import { useHideResults } from '#/hooks/use-hide-results'
import { BATTLE_HISTORY_WORDING, battleHistoryChoices } from '#/lib/battle-history-choices'
import { emceeArchiveSummary } from '#/lib/seo/page-snippets'
import { pictureSrcSet } from '#/lib/picture-src-set'

interface EmceeDetailProps {
  emceeId: string
}

function battleLeague(battle: EmceeBattle): string {
  return battle.event.league?.name ?? 'Unknown League'
}

const ACCOLADE_BADGE =
  'inline-flex min-w-0 items-center gap-2 border border-line-strong bg-surface px-2.5 py-1.5 text-sm font-medium leading-snug text-fg'

function AccoladeBadge({
  accolade,
  tournament,
}: {
  accolade: string
  tournament?: AccoladeTournament
}) {
  const label = <span className="min-w-0 [overflow-wrap:anywhere]">{accolade}</span>

  if (!tournament) return <span className={ACCOLADE_BADGE}>{label}</span>

  return (
    <Link
      to="/tournaments/$tournamentId"
      params={{ tournamentId: tournament.slug ?? tournament._id }}
      className={`${ACCOLADE_BADGE} transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px pointer-coarse:min-h-11`}
    >
      {label}
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  )
}

type ShownOutcome = EmceeBattleOutcome | 'draw'

function shownOutcome(battle: EmceeBattle, emceeId: string): ShownOutcome | null {
  return emceeBattleOutcome(battle, emceeId) ?? (battle.promo ? 'draw' : null)
}

const OUTCOME_STYLE: Record<
  ShownOutcome,
  { label: string; title: string; badge: string }
> = {
  won: {
    label: 'W',
    title: 'Won',
    badge: 'bg-success-soft text-success',
  },
  lost: {
    label: 'L',
    title: 'Lost',
    badge: 'bg-destructive-soft text-destructive',
  },
  draw: {
    label: 'D',
    title: 'Draw',
    badge: 'border border-line bg-white text-black',
  },
}

function OutcomeBadge({ outcome, isRevealed }: { outcome: ShownOutcome; isRevealed: boolean }) {
  const style = OUTCOME_STYLE[outcome]
  return (
    <span
      title={style.title}
      className={`score inline-flex h-8 w-8 items-center justify-center text-lg ${style.badge} ${isRevealed ? '' : 'result-line'}`}
    >
      <span aria-hidden="true">{style.label}</span>
      <span className="sr-only">{style.title}</span>
    </span>
  )
}

const compactNumber = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col bg-bg px-4 py-5 sm:px-5">
      <p className="label text-fg-subtle">{label}</p>
      <p className="score mt-3 text-4xl text-fg sm:text-5xl">{value}</p>
      {hint ? <p className="tnum mt-auto pt-2 text-xs text-fg-subtle">{hint}</p> : null}
    </div>
  )
}

function RecordStat({
  wins,
  losses,
  winRate,
}: {
  wins: number
  losses: number
  winRate: number
}) {
  const rate = Math.min(100, Math.max(0, winRate))
  return (
    <div className="col-span-2 flex min-w-0 flex-col bg-bg px-4 py-5 sm:col-span-3 sm:px-5 lg:col-span-2">
      <div className="flex items-baseline justify-between gap-4">
        <p className="label text-fg-subtle">FlipTop 1v1 record</p>
        <p className="label text-fg-subtle">Win rate</p>
      </div>
      <div className="mt-3 flex items-end justify-between gap-4">
        <p className="score flex items-baseline gap-2 text-4xl text-fg sm:text-5xl">
          <span>{wins}</span>
          <span className="text-lg text-fg-subtle">W</span>
          <span aria-hidden="true" className="text-fg-subtle">
            –
          </span>
          <span>{losses}</span>
          <span className="text-lg text-fg-subtle">L</span>
        </p>
        <p className="score text-4xl text-accent sm:text-5xl">{rate}%</p>
      </div>
      <div
        role="meter"
        aria-label="Win rate"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rate}
        className="mt-4 h-1.5 w-full bg-surface-3"
      >
        <div className="h-full bg-accent" style={{ width: `${rate}%` }} />
      </div>
    </div>
  )
}

function FormatRecordRow({ label, record, emphasis }: { label: string; record: EmceeRecord; emphasis?: boolean }) {
  const rate = Math.min(100, Math.max(0, record.winRate))
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto_5rem] items-center gap-x-4 px-2 py-3 sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,10rem)_4rem]">
      <span className={`min-w-0 truncate font-display text-xl uppercase leading-tight ${emphasis ? 'text-accent' : 'text-fg'}`}>
        {label}
      </span>
      <span className="score flex items-baseline gap-1.5 text-xl text-fg">
        <span>{record.wins}</span>
        <span className="text-sm text-fg-subtle">W</span>
        <span aria-hidden="true" className="text-fg-subtle">–</span>
        <span>{record.losses}</span>
        <span className="text-sm text-fg-subtle">L</span>
      </span>
      <div
        role="meter"
        aria-label={`${label} win rate`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={rate}
        className="hidden h-1.5 w-full bg-surface-3 sm:block"
      >
        <div className="h-full bg-accent" style={{ width: `${rate}%` }} />
      </div>
      <span className="score text-right text-xl text-fg">{rate}%</span>
    </li>
  )
}

function FormatRecords({
  battles,
  emceeId,
  isRevealed,
}: {
  battles: EmceeBattle[]
  emceeId: string
  isRevealed: boolean
}) {
  const [leagueId, setLeagueId] = useState('')

  const leagues = useMemo(() => {
    const byId = new Map<string, string>()
    for (const battle of battles) byId.set(emceeBattleLeagueId(battle), battleLeague(battle))
    return [...byId.entries()].map(([id, name]) => ({ id, name }))
  }, [battles])

  const records = useMemo(
    () => emceeFormatRecords(battles, emceeId, leagueId || null),
    [battles, emceeId, leagueId],
  )

  return (
    <section className={`mb-12 ${isRevealed ? '' : 'result-line'}`}>
      <div className="section-head">
        <h2>Records by format</h2>
        <span className="tnum text-xs uppercase tracking-label text-fg-subtle">
          {records.overall.total} decided
        </span>
      </div>

      {leagues.length > 0 ? (
        <div className="mb-4 flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
          <label htmlFor="emcee-record-league" className="label text-fg-subtle">
            League
          </label>
          <select
            id="emcee-record-league"
            value={leagueId}
            onChange={(e) => setLeagueId(e.target.value)}
            className="h-11 w-full min-w-0 cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:h-10 sm:max-w-[14rem]"
          >
            <option value="">All leagues</option>
            {leagues.map((league) => (
              <option key={league.id} value={league.id}>
                {league.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {records.overall.total === 0 ? (
        <p className="text-sm leading-normal text-fg-muted">
          No results recorded yet{leagueId ? ' in this league' : ''}.
        </p>
      ) : (
        <ul className="rows border-b border-line">
          <FormatRecordRow label="Overall" record={records.overall} emphasis />
          {records.formats.map((format) => (
            <FormatRecordRow key={format.type} label={format.label} record={format} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default function EmceeDetail({ emceeId }: EmceeDetailProps) {
  const [battleSort, setBattleSort] = useState<'recent' | 'highest_viewed'>('recent')
  const [leagueFilter, setLeagueFilter] = useState('All')
  const [formatFilter, setFormatFilter] = useState('All')
  const [isSuggestingEdit, setIsSuggestingEdit] = useState(false)
  const [isCorrectingHistory, setIsCorrectingHistory] = useState(false)
  const { hideResults } = useHideResults()
  const [revealedId, setRevealedId] = useState<string | null>(null)

  const {
    data: emcee,
    isLoading: isEmceeLoading,
    isError: isEmceeError,
    error: emceeError,
  } = useEmceeDetail(emceeId)

  const {
    data: battles = [],
    isLoading: isBattlesLoading,
    isLoadingError: isBattlesError,
    refetch: refetchBattles,
  } = useEmceeBattles(emcee?._id)
  const areBattlesUnknown = isBattlesLoading || isBattlesError

  const uniqueLeagues = useMemo(
    () => Array.from(new Set(battles.map(battleLeague))),
    [battles],
  )

  const battleFormats = useMemo(() => emceeBattleFormats(battles), [battles])

  const filteredBattles = useMemo(() => {
    return battles.filter(
      (battle) =>
        (leagueFilter === 'All' || battleLeague(battle) === leagueFilter) &&
        (formatFilter === 'All' || emceeBattleFormatType(battle) === formatFilter),
    )
  }, [battles, leagueFilter, formatFilter])

  const isFiltered = leagueFilter !== 'All' || formatFilter !== 'All'

  const sortedBattles = useMemo(() => {
    return [...filteredBattles].sort((a, b) => {
      if (battleSort === 'highest_viewed') {
        return (b.youtubeViews ?? 0) - (a.youtubeViews ?? 0)
      }
      return new Date(b.event.date).getTime() - new Date(a.event.date).getTime()
    })
  }, [filteredBattles, battleSort])

  const totalViews = useMemo(
    () => battles.reduce((sum, battle) => sum + (battle.youtubeViews ?? 0), 0),
    [battles],
  )

  const averageViews =
    battles.length > 0 ? Math.round(totalViews / battles.length) : 0

  const errorMessage =
    emceeError instanceof DataError
      ? emceeError.message
      : emceeError instanceof Error
        ? emceeError.message
        : 'Unable to load emcee profile'

  if (isEmceeLoading) {
    return (
      <div className="shell py-10" role="status" aria-live="polite">
        <span className="sr-only">Loading profile…</span>
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="aspect-square w-40 shrink-0 animate-pulse bg-surface-2 sm:w-52" />
          <div className="min-w-0 flex-1">
            <div className="h-4 w-24 animate-pulse bg-surface-2" />
            <div className="mt-4 h-16 w-2/3 animate-pulse bg-surface-2" />
            <div className="mt-4 h-3 w-full animate-pulse bg-surface-2" />
            <div className="mt-2 h-3 w-4/5 animate-pulse bg-surface-2" />
          </div>
        </div>
        <div className="mt-10">
          <LoadingRows rows={6} height="h-16" />
        </div>
      </div>
    )
  }

  if (isEmceeError || !emcee) {
    return (
      <div className="shell py-16">
        <ErrorState
          title={isEmceeError ? 'Could not load this profile' : 'Emcee not found'}
          message={isEmceeError ? errorMessage : 'This profile is not in the archive.'}
        />
        <Link
          to="/emcees"
          search={EMCEES_SEARCH_DEFAULTS}
          className="mt-5 inline-flex h-11 items-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All emcees
        </Link>
      </div>
    )
  }

  const location = formatEmceeLocation(emcee.hometown)
  const avatarUrl = resolveEmceeImage(emcee)
  const bio =
    emcee.longDescription?.trim() ||
    emcee.shortDescription?.trim() ||
    (areBattlesUnknown ? '' : emceeArchiveSummary(emcee, battles))
  const fullName = [emcee.firstName, emcee.lastName].filter(Boolean).join(' ')
  const socialLinks = heldSocialLinks(emcee)
  const isRevealed = revealedId === emcee._id
  const hasOutcomes = battles.some((battle) => shownOutcome(battle, emcee._id))
  const resultsHidden = hideResults && !isRevealed && hasOutcomes

  return (
    <div className="pb-16">
      <section className="border-b border-line-strong">
        <div className="shell pb-8 pt-6 sm:pb-10 sm:pt-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
            <Link
              to="/emcees"
              search={EMCEES_SEARCH_DEFAULTS}
              className="wiki inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All emcees
            </Link>
          </nav>

          <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
            <div className="aspect-square w-40 overflow-hidden border border-line bg-surface sm:w-full">
              {avatarUrl ? (
                <Img src={avatarUrl} srcSet={pictureSrcSet(emcee.cardImage, avatarUrl)} sizes="(min-width: 1024px) 16rem, (min-width: 640px) 13rem, 10rem" alt={emcee.alias} width={400} height={400} priority className="h-full w-full object-cover" />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-[image:var(--hatch)]">
                  <User className="h-10 w-10 text-fg-subtle" aria-hidden="true" />
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-col">
              <h1 className="font-display text-display-l uppercase text-fg">{emcee.alias}</h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-fg-muted">
                {fullName ? <span>{fullName}</span> : null}
                {location ? (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
                    {location}
                  </span>
                ) : null}
              </div>

              {emcee.accolades.length > 0 ? (
                <ul aria-label="Accolades" className="mt-5 flex flex-wrap gap-2">
                  {emcee.accolades.map((accolade) => (
                    <li key={accolade} className="flex min-w-0">
                      <AccoladeBadge
                        accolade={accolade}
                        tournament={emcee.accoladeTournaments?.find((item) => item.accolade === accolade)}
                      />
                    </li>
                  ))}
                </ul>
              ) : null}

              {bio ? (
                <p className="mt-5 max-w-measure text-base leading-loose text-fg-muted">
                  {bio}
                </p>
              ) : null}

              {socialLinks.length > 0 ? (
                <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {socialLinks.map(({ key, href, Icon, label }) => (
                    <li key={key}>
                      <SocialLink
                        href={href}
                        owner={emcee.alias}
                        className="wiki inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-fg-muted sm:min-h-0"
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {label}
                      </SocialLink>
                    </li>
                  ))}
                </ul>
              ) : null}

              <button
                type="button"
                onClick={() => setIsSuggestingEdit(true)}
                className="mt-5 inline-flex min-h-11 items-center gap-2 self-start border border-line-strong px-3 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px"
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                Suggest an edit
              </button>
            </div>
          </div>
        </div>
      </section>

      {isSuggestingEdit ? (
        <SuggestEmceeEditDialog emcee={emcee} onClose={() => setIsSuggestingEdit(false)} />
      ) : null}

      {isCorrectingHistory ? (
        <SuggestFactsCorrectionDialog
          page="emcee"
          pageId={emcee._id}
          choices={battleHistoryChoices(battles, emcee._id, resultsHidden)}
          wording={BATTLE_HISTORY_WORDING}
          onClose={() => setIsCorrectingHistory(false)}
        />
      ) : null}

      <section className="border-b border-line-strong" aria-label="Career record">
        <div className="shell px-0 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 sm:border-x sm:border-line lg:grid-cols-5 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
            <RecordStat wins={emcee.wins} losses={emcee.losses} winRate={emcee.winRate} />
            <Stat
              label="Battles"
              value={areBattlesUnknown ? '-' : battles.length.toLocaleString('en-US')}
              hint="In the archive"
            />
            <Stat
              label="Total views"
              value={areBattlesUnknown ? '-' : compactNumber.format(totalViews)}
              hint={areBattlesUnknown ? 'On YouTube' : `${totalViews.toLocaleString('en-US')} on YouTube`}
            />
            <Stat
              label="Avg / battle"
              value={areBattlesUnknown ? '-' : compactNumber.format(averageViews)}
              hint={areBattlesUnknown ? 'On YouTube' : `${averageViews.toLocaleString('en-US')} per battle`}
            />
          </div>
        </div>
      </section>

      <div className="shell pt-10 sm:pt-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            {areBattlesUnknown ? null : resultsHidden ? (
              <HiddenResultsNotice onReveal={() => setRevealedId(emcee._id)} className="mb-12" />
            ) : (
              <FormatRecords
                battles={battles}
                emceeId={emcee._id}
                isRevealed={isRevealed || !hasOutcomes}
              />
            )}

            <section>
              <div className="section-head">
                <h2>
                  Battle history
                  <span className="tnum whitespace-nowrap text-xs font-normal uppercase tracking-label text-fg-subtle">
                    {areBattlesUnknown ? '-' : `${sortedBattles.length} of ${battles.length}`}
                  </span>
                </h2>
                {areBattlesUnknown ? null : (
                  <SuggestCorrectionButton onClick={() => setIsCorrectingHistory(true)} />
                )}
              </div>

              {battles.length > 0 ? (
                <div className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5">
                  <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <label htmlFor="emcee-league-filter" className="label text-fg-subtle">
                      League
                    </label>
                    <select
                      id="emcee-league-filter"
                      value={leagueFilter}
                      onChange={(e) => setLeagueFilter(e.target.value)}
                      className="h-11 w-full min-w-0 cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:h-10 sm:max-w-[14rem]"
                    >
                      <option value="All">All leagues</option>
                      {uniqueLeagues.map((league) => (
                        <option key={league} value={league}>
                          {league}
                        </option>
                      ))}
                    </select>
                  </div>

                  {battleFormats.length > 1 ? (
                    <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                      <label htmlFor="emcee-format-filter" className="label text-fg-subtle">
                        Format
                      </label>
                      <select
                        id="emcee-format-filter"
                        value={formatFilter}
                        onChange={(e) => setFormatFilter(e.target.value)}
                        className="h-11 w-full min-w-0 cursor-pointer truncate border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:h-10 sm:w-auto"
                      >
                        <option value="All">All formats</option>
                        {battleFormats.map((format) => (
                          <option key={format.type} value={format.type}>
                            {format.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <label htmlFor="emcee-battle-sort" className="label text-fg-subtle">
                      Sort
                    </label>
                    <select
                      id="emcee-battle-sort"
                      value={battleSort}
                      onChange={(e) =>
                        setBattleSort(e.target.value as 'recent' | 'highest_viewed')
                      }
                      className="h-11 w-full min-w-0 cursor-pointer border border-line-strong bg-surface pl-3 pr-10 text-sm text-fg outline-none transition-colors focus:border-fg sm:h-10 sm:w-auto"
                    >
                      <option value="recent">Most recent</option>
                      <option value="highest_viewed">Most viewed</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {isBattlesLoading ? (
                <LoadingRows rows={6} height="h-16" />
              ) : isBattlesError ? (
                <ErrorState
                  title="Could not load the battles"
                  message="The archive is having trouble right now. Give it a moment and try again."
                  onRetry={() => void refetchBattles()}
                />
              ) : sortedBattles.length === 0 ? (
                <EmptyState
                  title={
                    battles.length === 0
                      ? 'No battles logged yet'
                      : formatFilter === 'All'
                        ? 'No battles in that league'
                        : leagueFilter === 'All'
                          ? 'No battles in that format'
                          : 'No battles in that league and format'
                  }
                  hint={
                    battles.length === 0
                      ? 'Battles appear here once they are added to the archive.'
                      : formatFilter === 'All'
                        ? 'Pick a different league to see more.'
                        : 'Pick a different league or format to see more.'
                  }
                  action={
                    battles.length > 0 && isFiltered ? (
                      <button
                        type="button"
                        onClick={() => {
                          setLeagueFilter('All')
                          setFormatFilter('All')
                        }}
                        className="h-11 whitespace-nowrap border border-line-strong px-4 font-display text-base font-bold uppercase tracking-[0.04em] text-fg transition-colors hover:border-fg hover:bg-fg hover:text-fg-inverse"
                      >
                        {formatFilter === 'All' ? 'All leagues' : 'Show all battles'}
                      </button>
                    ) : undefined
                  }
                />
              ) : (
                <>
                  <div
                    aria-hidden="true"
                    className="hidden grid-cols-[4rem_7rem_minmax(0,1fr)_6.5rem] gap-x-4 border-b border-line px-2 pb-2 sm:grid"
                  >
                    <span className="label text-fg-subtle">{resultsHidden ? 'Video' : 'Res'}</span>
                    <span className="label text-fg-subtle">Date</span>
                    <span className="label text-fg-subtle">Opponent · Event</span>
                    <span className="label text-right text-fg-subtle">Views</span>
                  </div>
                  <ul className="rows border-b border-line">
                    {sortedBattles.map((battle) => {
                      const opponents = emceeBattleOpponents(battle, emcee._id)
                      const soleOpponent = opponents?.length === 1 ? opponents[0] : null
                      const thumbnail = youtubeCardThumbnailUrl(resolveBattleYoutubeId(battle))
                      const opponentPath = soleOpponent
                        ? `/emcees/${soleOpponent.slug ?? soleOpponent._id}`
                        : null
                      const battleHref = `/battles/${battle.slug ?? battle._id}`
                      const eventHref = `/events/${battle.event.slug ?? battle.event._id}`
                      const league = battleLeague(battle)
                      const outcome = resultsHidden ? null : shownOutcome(battle, emcee._id)

                      return (
                        <li
                          key={battle._id}
                          className="fixture grid-cols-[4rem_minmax(0,1fr)_auto] gap-x-3 px-2 sm:grid-cols-[4rem_7rem_minmax(0,1fr)_6.5rem] sm:gap-x-4"
                        >
                          <span className="flex items-center">
                            {outcome ? (
                              <OutcomeBadge outcome={outcome} isRevealed={isRevealed} />
                            ) : thumbnail ? (
                              <Img src={thumbnail} alt={`${battle.name} thumbnail`} width={320} height={180} className="aspect-video w-16 border border-line bg-bg-inset object-cover" />
                            ) : (
                              <span className="aspect-video w-16 border border-line bg-bg-inset" />
                            )}
                          </span>

                          <EventDate
                            value={battle.event.date}
                            className="tnum hidden whitespace-nowrap text-sm text-fg-muted sm:block"
                          />

                          <div className="min-w-0">
                            <p className="truncate font-display text-xl uppercase leading-tight text-fg">
                              {opponents ? <span className="text-fg-subtle">vs </span> : null}
                              <Link to={battleHref} className="stretched">
                                {opponents
                                  ? formatOpponentAliases(opponents) || 'Unknown'
                                  : battle.name}
                              </Link>
                            </p>
                            <p className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-3 text-sm text-fg-muted">
                              <span className="tnum whitespace-nowrap sm:hidden"><EventDate value={battle.event.date} /> ·</span>
                              <LeagueLink
                                id={battle.event.league?._id}
                                slug={battle.event.league?.slug}
                                name={league}
                                className="over-stretched wiki whitespace-nowrap font-medium text-fg"
                                plainClassName="whitespace-nowrap font-medium text-fg"
                              />
                              <span aria-hidden="true">·</span>
                              <Link
                                to={eventHref}
                                className="over-stretched wiki min-w-0 truncate"
                              >
                                {battle.event.name}
                              </Link>
                              {opponentPath ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <Link
                                    to={opponentPath}
                                    className="over-stretched wiki whitespace-nowrap"
                                  >
                                    {soleOpponent?.alias ?? 'Opponent'}’s profile
                                  </Link>
                                </>
                              ) : null}
                            </p>
                          </div>

                          <span className="tnum text-right text-sm text-fg-muted">
                            {resolveBattleYoutubeId(battle)
                              ? (battle.youtubeViews ?? 0).toLocaleString()
                              : 'No video yet'}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-10">
            <section>
              <div className="section-head">
                <h2>Leagues</h2>
              </div>
              {uniqueLeagues.length === 0 ? (
                <p className="text-sm leading-normal text-fg-muted">
                  No league appearances recorded yet.
                </p>
              ) : (
                <ul className="rows border-b border-line">
                  {uniqueLeagues.map((name) => {
                    const inLeague = battles.filter((b) => battleLeague(b) === name)
                    const league = inLeague[0]?.event.league
                    return (
                      <li key={name} className="flex min-h-11 items-center justify-between gap-3">
                        <LeagueLink
                          id={league?._id}
                          slug={league?.slug}
                          name={name}
                          className="wiki inline-flex min-h-11 min-w-0 items-center text-sm text-fg"
                          plainClassName="min-w-0 truncate text-sm text-fg-muted"
                        />
                        <span className="score shrink-0 text-lg text-fg">{inLeague.length}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>
      <LastUpdatedBy recordId={emcee._id} />
    </div>
  )
}
