/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Eye, Calendar, Swords, Filter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { BATTLES, EMCEES } from '../data';

interface BattlesProps {
  onNavigate: (path: string) => void;
}

export default function Battles({ onNavigate }: BattlesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('All');
  const [eventFilter, setEventFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'highest_viewed'>('highest_viewed');

  // Dynamic filter lists
  const allLeagues = Array.from(new Set(BATTLES.map(b => b.league)));
  const allEvents = Array.from(new Set(BATTLES.map(b => b.eventName)));

  // Filter logic
  const filteredBattles = BATTLES.filter(battle => {
    const matchesSearch = battle.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          battle.league.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          battle.eventName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLeague = leagueFilter === 'All' || battle.league === leagueFilter;
    const matchesEvent = eventFilter === 'All' || battle.eventName === eventFilter;

    return matchesSearch && matchesLeague && matchesEvent;
  });

  // Sort logic
  const sortedBattles = [...filteredBattles].sort((a, b) => {
    if (sortBy === 'highest_viewed') {
      return b.views - a.views;
    } else {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Title Header */}
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Rap Battles Directory
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Dive into synchronized transcripts of iconic battles. Filter by league or tournament, sort by view counts, and enter active pen analysis.
        </p>
      </div>

      {/* Robust Filter Hub */}
      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-2xl">
        
        {/* Battle Title Search */}
        <div className="relative w-full lg:max-w-xs shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35" />
          <input
            id="battle-search-input"
            type="text"
            placeholder="SEARCH MATCHUPS, LEAGUES..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-none pl-9 pr-4 py-2.5 text-[10px] uppercase tracking-wider text-white placeholder-white/20 focus:outline-none focus:border-accent/40 transition-all font-sans"
          />
        </div>

        {/* Multi-Filter Select Controls */}
        <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-3 items-center justify-end font-sans">
          
          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">League:</span>
            <select
              id="league-filter-select"
              value={leagueFilter}
              onChange={(e) => setLeagueFilter(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px] font-sans"
            >
              <option value="All">All Leagues</option>
              {allLeagues.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">Event:</span>
            <select
              id="event-filter-select"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px] font-sans"
            >
              <option value="All">All Events</option>
              {allEvents.map(ev => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto shrink-0 justify-center">
            <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider font-semibold">Sort by:</span>
            <select
              id="battle-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'recent' | 'highest_viewed')}
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[140px] font-sans"
            >
              <option value="highest_viewed">Highest Viewed</option>
              <option value="recent">Most Recent</option>
            </select>
          </div>

        </div>
      </div>

      {/* Battle Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedBattles.length === 0 ? (
          <div className="col-span-full py-20 text-center text-white/40 font-mono text-[10px] uppercase tracking-widest">
            No battles found matching current query or filter selections.
          </div>
        ) : (
          sortedBattles.map(battle => {
            const mc1 = EMCEES.find(e => e.id === battle.emcee1Id);
            const mc2 = EMCEES.find(e => e.id === battle.emcee2Id);

            return (
              <div
                key={battle.id}
                onClick={() => onNavigate(`/battles/${battle.id}`)}
                className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-accent/35 transition-all cursor-pointer group flex flex-col justify-between"
              >
                {/* Media Image Holder */}
                <div className="relative aspect-video overflow-hidden bg-black">
                  <img
                    src={battle.thumbnail}
                    alt={battle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  
                  {/* Category Stamp on cards */}
                  <span className="absolute top-3 left-3 font-mono text-[9px] bg-accent text-black font-black px-2 py-0.5 rounded-none uppercase tracking-wider shadow-lg">
                    {battle.format} MATCH
                  </span>

                  <span className="absolute bottom-3 right-3 font-mono text-[9px] text-gray-300 bg-black/60 border border-white/10 px-2 py-0.5 rounded-none backdrop-blur-sm flex items-center gap-1 uppercase">
                    <Eye className="w-3.5 h-3.5 text-accent shrink-0" /> {battle.views.toLocaleString()}
                  </span>
                </div>

                {/* Information block */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div 
                      className="inline-flex items-center gap-1 bg-black/30 border border-white/10 px-2.5 py-1 rounded-none mb-2 cursor-pointer" 
                      onClick={(e) => { e.stopPropagation(); onNavigate(`/events/${battle.eventId}`); }}
                    >
                      <span className="font-mono text-[9px] text-[#888] font-bold uppercase truncate max-w-[180px]">
                        {battle.league} • {battle.eventName}
                      </span>
                    </div>

                    <h3 className="font-serif italic font-bold text-base text-white group-hover:text-accent transition-all line-clamp-1">
                      {battle.title}
                    </h3>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-sans">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1 shrink-0">
                        <img src={mc1?.avatar} className="w-6 h-6 rounded-none border border-white/10 object-cover" alt="" />
                        <img src={mc2?.avatar} className="w-6 h-6 rounded-none border border-white/10 object-cover" alt="" />
                      </div>
                      <p className="text-gray-400 font-bold uppercase tracking-wide text-[9px] truncate max-w-[130px]">
                        {mc1?.name} <span className="text-accent font-semibold lowercase">vs</span> {mc2?.name}
                      </p>
                    </div>

                    <div className="font-mono text-[9px] text-gray-500 flex items-center gap-1 uppercase">
                      <Calendar className="w-3.5 h-3.5" /> {battle.date}
                    </div>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
