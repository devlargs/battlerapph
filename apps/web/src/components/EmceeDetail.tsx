/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  MapPin, Eye, Swords, Award, TrendingUp, Calendar, 
  Heart, MessageSquare, ShieldCheck, ArrowLeft, Filter, RefreshCw,
  Twitter, Instagram, Youtube
} from 'lucide-react';
import { EMCEES, BATTLES, TOP_LINES } from '../data';

interface EmceeDetailProps {
  emceeId: string;
  onNavigate: (path: string) => void;
}

export default function EmceeDetail({ emceeId, onNavigate }: EmceeDetailProps) {
  const [battleSort, setBattleSort] = useState<'recent' | 'highest_viewed'>('recent');
  const [leagueFilter, setLeagueFilter] = useState('All');
  const [historyTab, setHistoryTab] = useState<'all' | 'upcoming'>('all');

  const emcee = EMCEES.find(e => e.id === emceeId);

  if (!emcee) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">Emcee profile not found</h2>
        <button 
          onClick={() => onNavigate('/emcees')}
          className="px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  // Career Win Rate
  const totalBattlesStats = emcee.stats.wins + emcee.stats.losses;
  const winRate = totalBattlesStats > 0 ? ((emcee.stats.wins / totalBattlesStats) * 100).toFixed(0) : '0';

  // Find all battles matching this emcee
  const matchedBattles = BATTLES.filter(b => b.emcee1Id === emcee.id || b.emcee2Id === emcee.id);

  // Filter by League
  const uniqueLeagues = Array.from(new Set(matchedBattles.map(b => b.league)));
  const filteredBattles = matchedBattles.filter(b => {
    return leagueFilter === 'All' || b.league === leagueFilter;
  });

  // Sort Battles
  const sortedBattles = [...filteredBattles].sort((a, b) => {
    if (battleSort === 'highest_viewed') {
      return b.views - a.views;
    } else {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
  });

  // Top Performing Lines (Verse Analytics)
  const topLines = TOP_LINES.filter(line => line.emceeId === emcee.id);

  // Mock upcoming match matching this emcee
  const MOCK_UPCOMING = [
    { opponent: 'Daylyt', event: 'Summer Madness XIV', date: '2026-08-22', location: 'Los Angeles, CA', league: 'Ultimate Rap League (URL)' },
    { opponent: 'Charron', event: 'World Domination IX', date: '2026-11-05', location: 'Toronto, ON', league: 'King of the Dot (KOTD)' }
  ];

  return (
    <div className="space-y-8 pb-16 animate-in fade-in duration-300">
      
      {/* Cover Page Header Block */}
      <section className="relative">
        <div className="h-44 sm:h-60 bg-gradient-to-r from-accent/5 to-[#0A0A0A] border-b border-white/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(224,251,46,0.05),transparent_40%)]" />
          <button
            onClick={() => onNavigate('/emcees')}
            className="absolute top-4 left-4 sm:left-8 px-3 py-1.5 bg-black/60 border border-white/10 rounded-none text-[10px] uppercase tracking-wider text-gray-300 hover:text-white flex items-center gap-1 backdrop-blur-sm cursor-pointer z-10 font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Emcees
          </button>
        </div>

        {/* Emcee Profile Overlay */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
            <img
              src={emcee.avatar}
              alt={emcee.name}
              referrerPolicy="no-referrer"
              className="w-32 h-32 sm:w-36 sm:h-36 rounded-none object-cover border-4 border-[#0A0A0A] shadow-2xl shrink-0"
            />
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif italic text-2xl sm:text-4xl font-bold text-white tracking-tight">
                  {emcee.name}
                </h1>
                <span className="font-mono text-[9px] font-semibold bg-accent/10 border border-accent/20 text-accent px-2.5 py-0.5 rounded-none uppercase tracking-wider block">
                  Active Competitor
                </span>
              </div>
              <p className="font-sans text-gray-400 text-xs sm:text-sm flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5 text-accent" /> {emcee.location}
              </p>
              <p className="font-sans text-xs sm:text-sm text-gray-300 max-w-3xl leading-relaxed">
                {emcee.bio}
              </p>
              {emcee.socials && (
                <div className="flex items-center gap-2 pt-2">
                  {emcee.socials.twitter && (
                    <a
                      href={emcee.socials.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 px-2.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all transition-colors duration-200 cursor-pointer"
                      title="Twitter / X"
                    >
                      <Twitter className="w-3 h-3" /> Twitter
                    </a>
                  )}
                  {emcee.socials.instagram && (
                    <a
                      href={emcee.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 px-2.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all transition-colors duration-200 cursor-pointer"
                      title="Instagram"
                    >
                      <Instagram className="w-3 h-3" /> Instagram
                    </a>
                  )}
                  {emcee.socials.youtube && (
                    <a
                      href={emcee.socials.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 px-2.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all transition-colors duration-200 cursor-pointer"
                      title="YouTube"
                    >
                      <Youtube className="w-3 h-3" /> YouTube
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Left Side Career Stats & Battles, Right Side Analytics & Profile */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT: Stats grid and Matchup history list (Col span 2) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Career Metrics Blocks */}
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <h3 className="font-serif italic font-bold text-base text-white border-b border-white/10 pb-2">
                Executive Career Audit
              </h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                
                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">Total Views</p>
                  <p className="font-sans font-black text-base sm:text-lg text-white mt-2">
                    {emcee.stats.views.toLocaleString()}
                  </p>
                  <div className="text-[9px] font-mono text-white/40 mt-1.5 flex items-center justify-center gap-0.5 uppercase">
                    <Eye className="w-3 h-3 text-accent" /> Youtube Standard
                  </div>
                </div>

                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">Battles Logged</p>
                  <p className="font-sans font-black text-base sm:text-lg text-white mt-2">
                    {emcee.stats.battles}
                  </p>
                  <div className="text-[9px] font-mono text-white/40 mt-1.5 flex items-center justify-center gap-0.5 uppercase">
                    <Swords className="w-3 h-3 text-accent" /> Platform Total
                  </div>
                </div>

                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">Average/Battle</p>
                  <p className="font-sans font-black text-base sm:text-lg text-white mt-2">
                    {emcee.stats.averageViews.toLocaleString()}
                  </p>
                  <div className="text-[9px] font-mono text-white/40 mt-1.5 uppercase">
                    Mean distribution
                  </div>
                </div>

                <div className="bg-black/30 border border-white/10 p-4 rounded-none text-center">
                  <p className="font-mono text-[9px] text-[#888] uppercase leading-none">W/L Standing</p>
                  <p className="font-mono font-black text-base sm:text-lg text-accent mt-2">
                    {emcee.stats.wins} - {emcee.stats.losses}
                  </p>
                  <span className="font-sans font-bold text-[9px] text-accent bg-accent/5 border border-accent/20 px-2 py-0.5 rounded-none inline-block mt-1.5 uppercase tracking-wider">
                    {winRate}% WinRate
                  </span>
                </div>

              </div>
            </section>

            {/* Matchup History Ledger */}
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-3 gap-3">
                
                {/* Ledger Title Tabs */}
                <div className="flex items-center gap-1 bg-black/35 border border-white/10 rounded-none p-1 shrink-0">
                  <button
                    onClick={() => setHistoryTab('all')}
                    className={`px-3 py-1.5 rounded-none text-[10px] uppercase tracking-wider font-semibold cursor-pointer ${
                      historyTab === 'all' ? 'bg-accent text-black font-black shadow-sm' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    HISTORY ({matchedBattles.length})
                  </button>
                  <button
                    onClick={() => setHistoryTab('upcoming')}
                    className={`px-3 py-1.5 rounded-none text-[10px] uppercase tracking-wider font-semibold cursor-pointer ${
                      historyTab === 'upcoming' ? 'bg-accent text-black font-black shadow-sm' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    UPCOMING ({MOCK_UPCOMING.length})
                  </button>
                </div>

                {/* Filters (only show for "all" tab) */}
                {historyTab === 'all' && (
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    <select
                      id="emcee-league-filter"
                      value={leagueFilter}
                      onChange={(e) => setLeagueFilter(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-none p-1.5 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer"
                    >
                      <option value="All">All Leagues</option>
                      {uniqueLeagues.map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>

                    <select
                      id="emcee-battle-sort"
                      value={battleSort}
                      onChange={(e) => setBattleSort(e.target.value as 'recent' | 'highest_viewed')}
                      className="bg-black/40 border border-white/10 rounded-none p-1.5 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer"
                    >
                      <option value="recent">Most Recent Date</option>
                      <option value="highest_viewed">Highest Views</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Matchup Data Grid */}
              {historyTab === 'all' ? (
                sortedBattles.length === 0 ? (
                  <div className="p-12 text-center text-white/40 text-xs font-mono uppercase tracking-widest">
                    No battles found matching selected filters on this profile.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedBattles.map(battle => {
                      const opponentId = battle.emcee1Id === emcee.id ? battle.emcee2Id : battle.emcee1Id;
                      const opponent = EMCEES.find(o => o.id === opponentId);
                      return (
                        <div
                          key={battle.id}
                          className="bg-black/20 hover:bg-black/40 border border-white/5 hover:border-accent/25 p-4 rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={opponent?.avatar}
                              alt={opponent?.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-none object-cover border border-white/10"
                            />
                            <div>
                              <p className="font-sans font-bold text-sm text-white">
                                vs. <span className="text-accent hover:underline cursor-pointer" onClick={() => onNavigate(`/emcees/${opponent?.id}`)}>{opponent?.name || 'Unknown'}</span>
                              </p>
                              <p className="font-mono text-[9px] text-[#777] uppercase mt-0.5">
                                {battle.league} • {battle.eventName}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-6 text-xs w-full sm:w-auto">
                            <div className="text-left sm:text-right">
                              <p className="font-mono text-gray-300 font-bold">{battle.views.toLocaleString()} views</p>
                              <p className="font-sans text-[10px] text-[#666]">{battle.date}</p>
                            </div>
                            <button
                              id={`analyze-${battle.id}`}
                              onClick={() => onNavigate(`/battles/${battle.id}`)}
                              className="px-3 py-1.5 bg-accent/10 hover:bg-accent border border-accent/20 hover:border-transparent text-accent hover:text-black text-[10px] font-bold uppercase rounded-none transition-colors cursor-pointer tracking-wider"
                            >
                              Analyze Playback
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  {MOCK_UPCOMING.map((match, idx) => (
                    <div
                      key={idx}
                      className="bg-black/20 border border-white/5 p-4 rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-sans font-bold text-sm text-white">vs. {match.opponent}</span>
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
                          <Calendar className="w-3.5 h-3.5 text-accent animate-pulse" /> {match.date}
                        </p>
                        <p className="font-sans text-[10px] text-gray-500 mt-0.5 font-semibold uppercase tracking-wider">{match.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </section>

          </div>

          {/* RIGHT SIDE: Career profile metrics & Verse Analytics (Col span 1) */}
          <div className="space-y-8">
            
            {/* Tale of Pen Attributes */}
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <h3 className="font-serif italic font-bold text-base text-white border-b border-white/10 pb-2">
                Emcee Profile Breakdown
              </h3>
              
              <div className="space-y-4 text-xs font-sans">
                
                {/* Age & Format Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/30 border border-white/10 p-3 rounded-none">
                    <span className="text-[#888] block text-[9px] font-mono uppercase">Age</span>
                    <span className="text-white font-bold text-xs mt-1 block uppercase">{emcee.stats.age} Years Old</span>
                  </div>
                  <div className="bg-black/30 border border-white/10 p-3 rounded-none">
                    <span className="text-[#888] block text-[9px] font-mono uppercase">Primary Flow Style</span>
                    <span className="text-accent font-bold text-xs mt-1 block truncate uppercase italic">{emcee.primaryStyle}</span>
                  </div>
                </div>

                {/* Key Strengths list */}
                <div className="space-y-2">
                  <span className="text-[#888] text-[9px] font-mono uppercase block">Key Strengths</span>
                  <div className="flex flex-wrap gap-1.5">
                    {emcee.strengths.map((str, i) => (
                      <span key={i} className="bg-accent/10 border border-accent/20 text-accent text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none">
                        {str}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Weaknesses list */}
                <div className="space-y-2">
                  <span className="text-[#888] text-[9px] font-mono uppercase block">Weakness Gaps</span>
                  <div className="flex flex-wrap gap-1.5">
                    {emcee.weaknesses.map((weak, i) => (
                      <span key={i} className="bg-white/5 border border-white/10 text-gray-300 text-[9px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-none">
                        {weak}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            </section>

            {/* Verse Analytics highlights */}
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
              <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <h3 className="font-serif italic font-bold text-base text-white">
                  Verse Analytics
                </h3>
              </div>
              <p className="font-sans text-[10px] text-gray-400 uppercase tracking-wide leading-relaxed">
                Top performing lines in battle history across annotations and likes.
              </p>

              <div className="space-y-4">
                {topLines.length === 0 ? (
                  <div className="p-4 text-center text-white/40 text-[10px] font-mono uppercase tracking-widest">
                    No verse lines preseeded/analyzed for this profile yet.
                  </div>
                ) : (
                  topLines.map(t => (
                    <div
                      key={t.id}
                      onClick={() => onNavigate(`/battles/${t.battleId}`)}
                      className="bg-black/30 hover:bg-black/50 border border-white/10 p-3.5 rounded-none space-y-3 cursor-pointer group transition-all"
                    >
                      <p className="font-mono text-[9px] text-[#8e8e9a] uppercase block font-semibold leading-none">
                        Source: <span className="text-gray-300 group-hover:text-accent transition-colors italic font-serif">{t.battleTitle}</span>
                      </p>
                      
                      <div className="border-l-2 border-accent pl-3 italic text-xs leading-relaxed text-white font-serif">
                        "{t.line}"
                      </div>

                      <p className="font-sans text-[11px] text-gray-400">
                        {t.context}
                      </p>

                      <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500 pt-2 border-t border-white/5">
                        <span className="flex items-center gap-1 text-accent font-bold">
                          <Heart className="w-3.5 h-3.5 text-accent fill-accent" /> {t.likes} Loves
                        </span>
                        <span className="flex items-center gap-1 text-white/40">
                          <MessageSquare className="w-3.5 h-3.5 text-accent" /> {t.annotationsCount} Annotations
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

          </div>

        </div>
      </div>

    </div>
  );
}
