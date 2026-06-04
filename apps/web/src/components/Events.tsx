/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowLeft, MapPin, Calendar, Swords, Filter, 
  Award, TrendingUp, Trophy, ArrowRight, Eye, ShieldAlert 
} from 'lucide-react';
import { EVENTS, BATTLES, EMCEES } from '../data';

interface EventsProps {
  eventId?: string; // Optional: If passed, acts as single event detail page
  onNavigate: (path: string) => void;
}

export default function Events({ eventId, onNavigate }: EventsProps) {
  const [leagueFilter, setLeagueFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'date' | 'alphabetical'>('date');

  // Single Event Detail View
  if (eventId) {
    const event = EVENTS.find(e => e.id === eventId);
    if (!event) {
      return (
        <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
          <h2 className="font-serif italic text-xl font-bold text-white">Event not found</h2>
          <button 
            onClick={() => onNavigate('/events')}
            className="px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none cursor-pointer"
          >
            Back to Events Historical Database
          </button>
        </div>
      );
    }

    // Find all battles matching this event's preseeded battles list
    const matchedBattles = BATTLES.filter(b => event.battleIds.includes(b.id));

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-in fade-in duration-300 font-sans">
        
        {/* Back Link */}
        <button
          onClick={() => onNavigate('/events')}
          className="text-gray-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider"
        >
          &larr; Back to Events Archive
        </button>

        {/* Poster Header Banner */}
        <div className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden shadow-2xl flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-60 h-80 shrink-0 bg-black relative border-r border-white/10">
            <img
              src={event.poster}
              alt={event.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="font-mono text-[9px] bg-accent/15 text-accent border border-accent/25 px-3 py-1 rounded-none uppercase tracking-widest font-bold">
                {event.league} Match Event
              </span>
              <h1 className="font-serif italic text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                {event.name}
              </h1>

              <div className="space-y-2 text-sm text-gray-300 pt-2 font-sans">
                <p className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide">
                  <Calendar className="w-4 h-4 text-accent shrink-0" /> {event.date}
                </p>
                <p className="flex items-center gap-2 font-semibold text-xs uppercase tracking-wide">
                  <MapPin className="w-4 h-4 text-accent shrink-0" /> {event.venue}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10">
              <p className="text-xs text-white/50 uppercase tracking-wider leading-relaxed">
                Official historical ledger containing synchronized lyric distributions. Match outcomes are curated by community votes and platform judges.
              </p>
            </div>
          </div>
        </div>

        {/* Visual Tournament Bracket Section (Isabuhay style) */}
        {event.hasBracket && event.bracket && (
          <section className="bg-gradient-to-br from-[#0f0f11] to-[#0A0A0A] border border-accent/10 p-6 rounded-none space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-accent/5 rounded-full blur-2xl" />
            
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <Trophy className="w-5 h-5 text-accent" />
              <div>
                <h3 className="font-serif italic font-bold text-base text-white">
                  {event.bracket.title}
                </h3>
                <p className="font-sans text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">
                  Click any match to study specific historical lyric transcript outcomes.
                </p>
              </div>
            </div>

            {/* Structured Bracket Nodes Flex Tree layout representation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center text-xs pb-4">
              
              {/* Semi-final match 1 (Geechi vs Rum) */}
              <div className="space-y-4">
                <span className="font-mono text-[9px] text-[#888] uppercase font-bold text-center block tracking-widest">Semifinal A</span>
                
                <div onClick={() => onNavigate('/battles/gotti_vs_nitty')} className="bg-black/30 border border-white/10 rounded-none p-3 hover:border-accent/40 transition-all cursor-pointer select-none space-y-2 font-sans relative">
                  <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-white">
                    <span>Geechi Gotti</span>
                    <span className="font-mono text-black font-black bg-accent px-1.5 py-0.5 rounded-none">3</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-gray-400 border-t border-white/5 pt-1">
                    <span>Rum Nitty</span>
                    <span className="font-mono bg-white/5 px-1.5 py-0.5 rounded-none">2</span>
                  </div>
                  <span className="absolute -right-3 top-1/2 -translate-y-1/2 w-4 h-[1px] bg-accent/30 hidden md:block" />
                </div>
              </div>

              {/* Grand Final Center node layout */}
              <div className="space-y-4 relative">
                <span className="font-mono text-[9px] text-accent uppercase font-bold text-center block flex items-center justify-center gap-1 tracking-widest">
                  👑 Grand Championship Match
                </span>
                
                <div className="bg-black/50 border border-accent/20 rounded-none p-4 text-center space-y-3 relative">
                  <Trophy className="w-8 h-8 text-accent mx-auto animate-bounce mt-1" />
                  
                  <div className="space-y-1">
                    <p className="text-white font-serif italic font-bold text-sm">Geechi Gotti</p>
                    <p className="text-[#666] text-[8px] uppercase font-mono">VS</p>
                    <p className="text-white font-serif italic font-bold text-sm">Viixen the Assassin</p>
                  </div>

                  <button
                    onClick={() => onNavigate('/battles/gotti_vs_viixen')}
                    className="w-full py-1.5 bg-accent hover:bg-accent/90 text-black text-[10px] font-black rounded-none uppercase mt-2 shadow transition-colors cursor-pointer tracking-wider"
                  >
                     Analyze Grand Finale
                  </button>
                </div>
              </div>

              {/* Semi-final match 2 (Viixen vs Casey) */}
              <div className="space-y-4">
                <span className="font-mono text-[9px] text-[#888] uppercase font-bold text-center block tracking-widest">Semifinal B</span>
                
                <div onClick={() => onNavigate('/battles/viixen_vs_casey')} className="bg-black/30 border border-white/10 rounded-none p-3 hover:border-accent/40 transition-all cursor-pointer select-none space-y-2 font-sans relative">
                  <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-white">
                    <span>Viixen the Assassin</span>
                    <span className="font-mono text-black font-black bg-accent px-1.5 py-0.5 rounded-none">3</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] uppercase font-semibold text-gray-400 border-t border-white/5 pt-1">
                    <span>Casey Jay</span>
                    <span className="font-mono bg-white/5 px-1.5 py-0.5 rounded-none">1</span>
                  </div>
                  <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-4 h-[1px] bg-accent/30 hidden md:block" />
                </div>
              </div>

            </div>
          </section>
        )}

        {/* Event Complete List Card of Battles */}
        <section className="space-y-4">
          <h3 className="font-serif italic font-bold text-lg text-white">
            Matches Logged in this Event
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {matchedBattles.map(battle => {
              const mc1 = EMCEES.find(e => e.id === battle.emcee1Id);
              const mc2 = EMCEES.find(e => e.id === battle.emcee2Id);

              return (
                <div
                  key={battle.id}
                  onClick={() => onNavigate(`/battles/${battle.id}`)}
                  className="bg-[#0f0f11] border border-white/10 hover:border-white/20 rounded-none overflow-hidden flex flex-col justify-between cursor-pointer transition-all group"
                >
                  <div className="aspect-video relative overflow-hidden bg-black">
                    <img src={battle.thumbnail} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
                    
                    <span className="absolute bottom-2.5 right-2.5 font-mono text-[9px] text-[#aaa] bg-black/50 border border-white/5 px-2 py-0.5 rounded-none">
                      {battle.views.toLocaleString()} Views
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-serif italic font-bold text-white text-base truncate pr-1 group-hover:text-accent transition-colors">
                      {battle.title}
                    </h4>
                    
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-wide font-bold text-gray-400 font-sans">
                      <span>{mc1?.name}</span>
                      <span className="text-accent">vs</span>
                      <span>{mc2?.name}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-black/45 border-t border-white/10 flex justify-between items-center text-[10px] text-accent font-sans font-bold uppercase tracking-wider group-hover:underline">
                    <span>Analyze Pen schemes</span>
                    <span>&rarr;</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>
    );
  }

  // All Events Historical Database View
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Title Header */}
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Events Database
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Historical repository cataloging specific marquee battle nights across URL, Chrome 23, FlipTop, and global tournament brackets.
        </p>
      </div>

      {/* Filters bar */}
      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-4 flex flex-col sm:flex-row gap-4 items-center justify-between text-xs font-sans shadow-xl">
        
        <div className="flex items-center gap-1 bg-black/35 border border-white/10 p-1 rounded-none">
          <button
            onClick={() => setLeagueFilter('All')}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer ${
              leagueFilter === 'All' ? 'bg-accent text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            All Leagues
          </button>
          <button
            onClick={() => setLeagueFilter('Ultimate Rap League (URL)')}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer ${
              leagueFilter === 'Ultimate Rap League (URL)' ? 'bg-accent text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            URL
          </button>
          <button
            onClick={() => setLeagueFilter('Chrome 23')}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer ${
              leagueFilter === 'Chrome 23' ? 'bg-accent text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            Chrome 23
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-white/40 font-mono text-[10px] uppercase tracking-wider font-semibold">Sort by:</span>
          <select
            id="event-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'alphabetical')}
            className="bg-black/40 border border-white/10 rounded-none px-3 py-1.5 text-[10px] uppercase tracking-wider text-white font-sans focus:outline-none focus:border-accent/40"
          >
            <option value="date">Most Recent Date</option>
            <option value="alphabetical">Alphabetical (A-Z)</option>
          </select>
        </div>

      </div>

      {/* Events Grid deck List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {EVENTS.filter(e => leagueFilter === 'All' || e.league === leagueFilter)
               .sort((a, b) => {
                 if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
                 return new Date(b.date).getTime() - new Date(a.date).getTime();
               })
               .map(event => (
                 <div
                   key={event.id}
                   onClick={() => onNavigate(`/events/${event.id}`)}
                   className="bg-[#0f0f11] border border-white/10 hover:border-white/20 rounded-none overflow-hidden transition-all cursor-pointer flex flex-col justify-between group shadow-xl"
                 >
                   <div>
                     <div className="aspect-[4/3] bg-black relative overflow-hidden">
                       <img src={event.poster} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75" alt="" />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                       
                       {event.hasBracket && (
                         <span className="absolute top-3 left-3 font-mono text-[9px] bg-accent text-black font-black px-2 py-0.5 rounded-none uppercase tracking-widest shadow-lg border border-accent/20">
                           Tournament Bracket
                         </span>
                       )}
                     </div>

                     <div className="p-5 space-y-2 font-sans overflow-hidden">
                       <span className="font-mono text-[9px] text-accent uppercase tracking-widest font-black leading-none block">
                         {event.league}
                       </span>
                       <h3 className="font-serif italic text-base font-bold text-white group-hover:text-accent transition-colors line-clamp-1">
                         {event.name}
                       </h3>
                       
                       <p className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-1 uppercase font-semibold tracking-wide">
                         <MapPin className="w-3.5 h-3.5 text-accent" /> {event.venue}
                       </p>
                     </div>
                   </div>

                   <div className="p-4 bg-black/45 border-t border-white/10 flex justify-between items-center text-xs font-sans text-gray-400">
                     <span className="font-mono text-[9px] uppercase tracking-wider">{event.date}</span>
                     <span className="text-accent group-hover:underline font-bold uppercase tracking-widest text-[9px] flex items-center gap-1">
                       View Event &rarr;
                     </span>
                   </div>
                 </div>
               ))}
      </div>

    </div>
  );
}
