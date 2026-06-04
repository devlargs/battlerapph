/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  MapPin,
  Eye,
  Swords,
  TrendingUp,
  Calendar,
  ArrowLeft,
  Twitter,
  Instagram,
  Youtube,
  Loader2,
  User,
} from 'lucide-react'
import { useEmceeBattles, useEmceeDetail } from '#/hooks/use-emcee-detail'
import {
  formatBattleDate,
  formatEmceeLocation,
  resolveEmceeImage,
} from '#/services/graphql/emcees'
import type { EmceeBattle } from '#/services/graphql/types/emcee'
import { GraphQLError } from '#/utils/fetchGraphQL'

interface EmceeDetailProps {
  emceeId: string
}

/** Placeholder profile fields until API exposes them */
const STATIC_PROFILE = {
  age: 28,
  primaryStyle: 'Real Talk & Punchlines',
  strengths: ['Authentic Delivery', 'Crowd Connection', 'Punchlines'],
  weaknesses: ['Complex Wordplay', 'Speed Variation'],
} as const

const MOCK_UPCOMING = [
  {
    opponent: 'Daylyt',
    event: 'Summer Madness XIV',
    date: '2026-08-22',
    location: 'Los Angeles, CA',
    league: 'Ultimate Rap League (URL)',
  },
  {
    opponent: 'Charron',
    event: 'World Domination IX',
    date: '2026-11-05',
    location: 'Toronto, ON',
    league: 'King of the Dot (KOTD)',
  },
]

function battleLeague(battle: EmceeBattle): string {
  return battle.event.league?.name ?? 'Unknown League'
}

export default function EmceeDetail({ emceeId }: EmceeDetailProps) {
  const [battleSort, setBattleSort] = useState<'recent' | 'highest_viewed'>(
    'recent',
  )
  const [leagueFilter, setLeagueFilter] = useState('All')
  const [historyTab, setHistoryTab] = useState<'all' | 'upcoming'>('all')

  const {
    data: emcee,
    isLoading: isEmceeLoading,
    isError: isEmceeError,
    error: emceeError,
  } = useEmceeDetail(emceeId)

  const { data: battles = [], isLoading: isBattlesLoading } = useEmceeBattles(
    emcee?._id,
  )

  const uniqueLeagues = useMemo(
    () => Array.from(new Set(battles.map(battleLeague))),
    [battles],
  )

  const filteredBattles = useMemo(() => {
    return battles.filter(
      (battle) => leagueFilter === 'All' || battleLeague(battle) === leagueFilter,
    )
  }, [battles, leagueFilter])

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
    emceeError instanceof GraphQLError
      ? emceeError.message
      : emceeError instanceof Error
        ? emceeError.message
        : 'Unable to load emcee profile'

  if (isEmceeLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-gray-500 font-sans text-xs uppercase tracking-widest">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Loading profile…
      </div>
    )
  }

  if (isEmceeError || !emcee) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">
          {isEmceeError ? errorMessage : 'Emcee profile not found'}
        </h2>
        <Link
          to="/emcees"
          search={{ page: 1, sort: 'alias_asc' }}
          className="inline-block px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Directory
        </Link>
      </div>
    )
  }

  const location =
    formatEmceeLocation(emcee.hometown) ?? 'Philippines'
  const avatarUrl = resolveEmceeImage(emcee)
  const bio = emcee.longDescription ?? emcee.shortDescription ?? ''
  const fullName = [emcee.firstName, emcee.lastName].filter(Boolean).join(' ')
  const socialLinks = [
    { key: 'twitter', href: emcee.twitter, Icon: Twitter, label: 'Twitter' },
    {
      key: 'instagram',
      href: emcee.instagram,
      Icon: Instagram,
      label: 'Instagram',
    },
    { key: 'youtube', href: emcee.youtube, Icon: Youtube, label: 'YouTube' },
  ].filter((link) => Boolean(link.href))

  return (
    <div className="space-y-8 pb-16 animate-in fade-in duration-300">
      <section className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pt-4">
            <Link
              to="/emcees"
              search={{ page: 1, sort: 'alias_asc' }}
              className="inline-flex px-3 py-1.5 bg-white/5 border border-white/10 rounded-none text-[10px] uppercase tracking-wider text-gray-300 hover:text-white items-center gap-1 cursor-pointer font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Emcees
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 items-start pt-6 pb-6 sm:pt-8 sm:pb-8">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={emcee.alias}
                referrerPolicy="no-referrer"
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-none object-cover border border-white/10 shadow-2xl shrink-0"
              />
            ) : (
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-none border border-white/10 shadow-2xl shrink-0 bg-white/5 flex items-center justify-center">
                <User className="w-12 h-12 text-white/20" />
              </div>
            )}

            <div className="flex-1 min-w-0 space-y-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <h1 className="font-serif italic text-2xl sm:text-4xl font-bold text-white tracking-tight leading-none">
                    {emcee.alias}
                  </h1>
                  {fullName && (
                    <span className="font-sans text-[10px] text-gray-400 uppercase tracking-wider">
                      {fullName}
                    </span>
                  )}
                  <span className="font-mono text-[9px] font-semibold bg-accent/10 border border-accent/20 text-accent px-2.5 py-0.5 rounded-none uppercase tracking-wider">
                    Active Competitor
                  </span>
                </div>
                <p className="font-sans text-gray-400 text-xs sm:text-sm flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />{' '}
                  {location}
                </p>
              </div>

              {bio && (
                <p className="font-sans text-xs sm:text-sm text-gray-300 leading-relaxed border-t border-white/10 pt-3">
                  {bio}
                </p>
              )}

              {socialLinks.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  {socialLinks.map(({ key, href, Icon, label }) => (
                    <a
                      key={key}
                      href={href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 px-2.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors duration-200 cursor-pointer"
                      title={label}
                    >
                      <Icon className="w-3 h-3" /> {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <h3 className="font-serif italic font-bold text-base text-white border-b border-white/10 pb-2">
                Executive Career Audit
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">
                    Total Views
                  </p>
                  <p className="font-sans font-black text-base sm:text-lg text-white mt-2">
                    {totalViews.toLocaleString()}
                  </p>
                  <div className="text-[9px] font-mono text-white/40 mt-1.5 flex items-center justify-center gap-0.5 uppercase">
                    <Eye className="w-3 h-3 text-accent" /> Youtube Standard
                  </div>
                </div>

                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">
                    Battles Logged
                  </p>
                  <p className="font-sans font-black text-base sm:text-lg text-white mt-2">
                    {battles.length}
                  </p>
                  <div className="text-[9px] font-mono text-white/40 mt-1.5 flex items-center justify-center gap-0.5 uppercase">
                    <Swords className="w-3 h-3 text-accent" /> Platform Total
                  </div>
                </div>

                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">
                    Average/Battle
                  </p>
                  <p className="font-sans font-black text-base sm:text-lg text-white mt-2">
                    {averageViews.toLocaleString()}
                  </p>
                  <div className="text-[9px] font-mono text-white/40 mt-1.5 uppercase">
                    Mean distribution
                  </div>
                </div>

                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">
                    W/L Standing
                  </p>
                  <p className="font-mono font-black text-base sm:text-lg text-accent mt-2">
                    {emcee.wins} - {emcee.losses}
                  </p>
                  <span className="font-sans font-bold text-[9px] text-accent bg-accent/5 border border-accent/20 px-2 py-0.5 rounded-none inline-block mt-1.5 uppercase tracking-wider">
                    {emcee.winRate}% WinRate
                  </span>
                </div>
              </div>
            </section>

            {emcee.accolades.length > 0 && (
              <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
                <h3 className="font-serif italic font-bold text-base text-white border-b border-white/10 pb-2">
                  Achievements
                </h3>
                <div className="flex flex-wrap gap-2">
                  {emcee.accolades.map((accolade) => (
                    <span
                      key={accolade}
                      className="bg-accent/10 border border-accent/20 text-accent text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none"
                    >
                      🏆 {accolade}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-3 gap-3">
                <div className="flex items-center gap-1 bg-black/35 border border-white/10 rounded-none p-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setHistoryTab('all')}
                    className={`px-3 py-1.5 rounded-none text-[10px] uppercase tracking-wider font-semibold cursor-pointer ${
                      historyTab === 'all'
                        ? 'bg-accent text-black font-black shadow-sm'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    HISTORY ({battles.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryTab('upcoming')}
                    className={`px-3 py-1.5 rounded-none text-[10px] uppercase tracking-wider font-semibold cursor-pointer ${
                      historyTab === 'upcoming'
                        ? 'bg-accent text-black font-black shadow-sm'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    UPCOMING ({MOCK_UPCOMING.length})
                  </button>
                </div>

                {historyTab === 'all' && (
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <select
                      id="emcee-league-filter"
                      value={leagueFilter}
                      onChange={(e) => setLeagueFilter(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-none p-1.5 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer"
                    >
                      <option value="All">All Leagues</option>
                      {uniqueLeagues.map((league) => (
                        <option key={league} value={league}>
                          {league}
                        </option>
                      ))}
                    </select>

                    <select
                      id="emcee-battle-sort"
                      value={battleSort}
                      onChange={(e) =>
                        setBattleSort(
                          e.target.value as 'recent' | 'highest_viewed',
                        )
                      }
                      className="bg-black/40 border border-white/10 rounded-none p-1.5 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer"
                    >
                      <option value="recent">Most Recent Date</option>
                      <option value="highest_viewed">Highest Views</option>
                    </select>
                  </div>
                )}
              </div>

              {historyTab === 'all' ? (
                isBattlesLoading ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-gray-500 font-sans text-xs uppercase tracking-widest">
                    <Loader2 className="w-4 h-4 animate-spin text-accent" />
                    Loading battles…
                  </div>
                ) : sortedBattles.length === 0 ? (
                  <div className="p-12 text-center text-white/40 text-xs font-mono uppercase tracking-widest">
                    No battles found matching selected filters on this profile.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedBattles.map((battle) => {
                      const opponent = battle.emcees.find(
                        (entry) => entry._id !== emcee._id,
                      )
                      const opponentAvatar = opponent
                        ? resolveEmceeImage(opponent)
                        : null
                      const opponentPath = opponent
                        ? `/emcees/${opponent.slug ?? opponent._id}`
                        : null
                      const battlePath = `/battles/${battle.slug ?? battle._id}`

                      return (
                        <div
                          key={battle._id}
                          className="bg-black/20 hover:bg-black/40 border border-white/5 hover:border-accent/25 p-4 rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            {opponentAvatar ? (
                              <img
                                src={opponentAvatar}
                                alt={opponent?.alias}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-none object-cover border border-white/10"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-none border border-white/10 bg-white/5 flex items-center justify-center">
                                <User className="w-4 h-4 text-white/30" />
                              </div>
                            )}
                            <div>
                              <p className="font-sans font-bold text-sm text-white">
                                vs.{' '}
                                {opponentPath ? (
                                  <Link
                                    to={opponentPath}
                                    className="text-accent hover:underline"
                                  >
                                    {opponent?.alias ?? 'Unknown'}
                                  </Link>
                                ) : (
                                  <span className="text-accent">
                                    {opponent?.alias ?? 'Unknown'}
                                  </span>
                                )}
                              </p>
                              <p className="font-mono text-[9px] text-[#777] uppercase mt-0.5">
                                {battleLeague(battle)} • {battle.event.name}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-6 text-xs w-full sm:w-auto">
                            <div className="text-left sm:text-right">
                              <p className="font-mono text-gray-300 font-bold">
                                {(battle.youtubeViews ?? 0).toLocaleString()} views
                              </p>
                              <p className="font-sans text-[10px] text-[#666]">
                                {formatBattleDate(battle.event.date)}
                              </p>
                            </div>
                            <Link
                              to={battlePath}
                              className="px-3 py-1.5 bg-accent/10 hover:bg-accent border border-accent/20 hover:border-transparent text-accent hover:text-black text-[10px] font-bold uppercase rounded-none transition-colors cursor-pointer tracking-wider"
                            >
                              Analyze Playback
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  {MOCK_UPCOMING.map((match) => (
                    <div
                      key={`${match.event}-${match.opponent}`}
                      className="bg-black/20 border border-white/5 p-4 rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-sans font-bold text-sm text-white">
                            vs. {match.opponent}
                          </span>
                          <span className="font-mono text-[8px] bg-accent/15 border border-accent/20 text-accent px-2 py-0.5 rounded-none font-bold uppercase tracking-wide">
                            Pending Contract
                          </span>
                        </div>
                        <p className="font-mono text-[9px] text-gray-500 uppercase">
                          {match.league} • {match.event}
                        </p>
                      </div>
                      <div className="text-left sm:text-right text-xs">
                        <p className="font-mono text-accent font-bold flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-accent animate-pulse" />{' '}
                          {match.date}
                        </p>
                        <p className="font-sans text-[10px] text-gray-500 mt-0.5 font-semibold uppercase tracking-wider">
                          {match.location}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <h3 className="font-serif italic font-bold text-base text-white border-b border-white/10 pb-2">
                Emcee Profile Breakdown
              </h3>

              <div className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/30 border border-white/10 p-3 rounded-none">
                    <span className="text-[#888] block text-[9px] font-mono uppercase">
                      Age
                    </span>
                    <span className="text-white font-bold text-xs mt-1 block uppercase">
                      {STATIC_PROFILE.age} Years Old
                    </span>
                  </div>
                  <div className="bg-black/30 border border-white/10 p-3 rounded-none">
                    <span className="text-[#888] block text-[9px] font-mono uppercase">
                      Primary Flow Style
                    </span>
                    <span className="text-accent font-bold text-xs mt-1 block truncate uppercase italic">
                      {STATIC_PROFILE.primaryStyle}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[#888] text-[9px] font-mono uppercase block">
                    Key Strengths
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {STATIC_PROFILE.strengths.map((str) => (
                      <span
                        key={str}
                        className="bg-accent/10 border border-accent/20 text-accent text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none"
                      >
                        {str}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[#888] text-[9px] font-mono uppercase block">
                    Weakness Gaps
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {STATIC_PROFILE.weaknesses.map((weak) => (
                      <span
                        key={weak}
                        className="bg-white/5 border border-white/10 text-gray-300 text-[9px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-none"
                      >
                        {weak}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <h3 className="font-serif italic font-bold text-base text-white">
                  Verse Analytics
                </h3>
              </div>
              <p className="font-sans text-[10px] text-gray-400 uppercase tracking-wide leading-relaxed">
                Top performing lines in battle history across annotations and
                likes.
              </p>

              <div className="p-4 text-center text-white/40 text-[10px] font-mono uppercase tracking-widest">
                No verse lines preseeded/analyzed for this profile yet.
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
