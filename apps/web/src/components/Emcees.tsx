/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, MapPin, Eye, Swords, Award, Filter, SlidersHorizontal, ArrowUpDown, Twitter, Instagram, Youtube } from 'lucide-react';
import { EMCEES } from '../data';
import type { Emcee } from '../types';

interface EmceesProps {
  onNavigate: (path: string) => void;
}

type SortOption = 'highest_viewed' | 'total_battles' | 'average_views' | 'alphabetical' | 'debut_year';

export default function Emcees({ onNavigate }: EmceesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Male' | 'Female'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('highest_viewed');

  // Filter emcees
  const filteredEmcees = EMCEES.filter(emcee => {
    const matchesSearch = emcee.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          emcee.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = genderFilter === 'All' || emcee.gender === genderFilter;
    return matchesSearch && matchesGender;
  });

  // Sort emcees
  const sortedEmcees = [...filteredEmcees].sort((a, b) => {
    switch (sortBy) {
      case 'highest_viewed':
        return b.stats.views - a.stats.views;
      case 'total_battles':
        return b.stats.battles - a.stats.battles;
      case 'average_views':
        return b.stats.averageViews - a.stats.averageViews;
      case 'alphabetical':
        return a.name.localeCompare(b.name);
      case 'debut_year':
        return a.debutYear - b.debutYear;
      default:
        return 0;
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Title & Description Header */}
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Emcees Directory
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Browse profiles, study head-to-head records, analyze lyric style guidelines, and track the career trajectories of top battle rap contenders.
        </p>
      </div>

      {/* Filter and Sorting Bar */}
      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex flex-col md:flex-row gap-4 items-center justify-between shadow-2xl">
        
        {/* Search Input */}
        <div className="relative w-full md:max-w-xs shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            id="emcee-search-field"
            type="text"
            placeholder="SEARCH BY NAME, STATE..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-none pl-9 pr-4 py-2.5 text-[10px] uppercase tracking-wider text-white placeholder-white/20 focus:outline-none focus:border-accent/40 transition-all font-sans"
          />
        </div>

        {/* Filters and Sorters */}
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4 items-center justify-end">
          
          {/* Gender Filter Tabs */}
          <div className="flex items-center gap-1 bg-black/30 border border-white/10 rounded-none p-1 w-full sm:w-auto justify-center">
            {(['All', 'Male', 'Female'] as const).map((gender) => (
              <button
                key={gender}
                onClick={() => setGenderFilter(gender)}
                className={`px-3 py-1.5 rounded-none text-[10px] uppercase tracking-wider font-semibold cursor-pointer transition-colors ${
                  genderFilter === gender 
                    ? 'bg-accent text-black font-black shadow-sm' 
                    : 'text-white/45 hover:text-white'
                }`}
              >
                {gender}
              </button>
            ))}
          </div>

          {/* Sort Menu */}
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-center">
            <span className="font-sans text-[10px] uppercase tracking-wider text-white/40 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort by:
            </span>
            <select
              id="emcee-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-black/40 border border-white/10 rounded-none px-3 py-2 text-[10px] uppercase tracking-wider text-white focus:outline-none focus:border-accent/40 cursor-pointer min-w-[150px] font-sans"
            >
              <option value="highest_viewed">Highest Viewed</option>
              <option value="total_battles">Total Battles</option>
              <option value="average_views">Average Views</option>
              <option value="alphabetical">Alphabetical (A-Z)</option>
              <option value="debut_year">Debut Year (A-Z)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {sortedEmcees.length === 0 ? (
          <div className="col-span-full py-16 text-center text-white/40 font-mono text-[10px] uppercase tracking-widest">
            No Emcees found matching your search. Try adjusting filters!
          </div>
        ) : (
          sortedEmcees.map(emcee => (
            <div
              key={emcee.id}
              onClick={() => onNavigate(`/emcees/${emcee.id}`)}
              className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-accent/35 transition-all cursor-pointer group flex flex-col justify-between"
            >
              {/* Card Main Block */}
              <div>
                {/* Cover/Avatar Header */}
                <div className="relative aspect-square overflow-hidden bg-black">
                  <img
                    src={emcee.avatar}
                    alt={emcee.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                  
                  {/* Location badge on cover bottom */}
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                    <div>
                      <h3 className="font-serif italic font-bold text-base sm:text-lg text-white tracking-tight leading-tight">
                        {emcee.name}
                      </h3>
                      <p className="font-sans text-[10px] text-gray-300 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-accent shrink-0" /> {emcee.location}
                      </p>
                    </div>
                    <span className="font-mono text-[9px] bg-accent/10 text-accent px-2 py-0.5 rounded-none border border-accent/25 font-bold uppercase tracking-wider">
                      {emcee.debutYear} Debut
                    </span>
                  </div>
                </div>

                {/* Info and Statistics List */}
                <div className="p-4 space-y-3">
                  <p className="font-sans text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                    {emcee.bio}
                  </p>

                  {emcee.socials && (
                    <div className="flex items-center gap-1.5 pt-0.5" onClick={(e) => e.stopPropagation()}>
                      {emcee.socials.twitter && (
                        <a
                          href={emcee.socials.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black transition-all cursor-pointer"
                          title="Twitter / X"
                        >
                          <Twitter className="w-3 h-3" />
                        </a>
                      )}
                      {emcee.socials.instagram && (
                        <a
                          href={emcee.socials.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black transition-all cursor-pointer"
                          title="Instagram"
                        >
                          <Instagram className="w-3 h-3" />
                        </a>
                      )}
                      {emcee.socials.youtube && (
                        <a
                          href={emcee.socials.youtube}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-white/5 hover:bg-accent border border-white/10 hover:border-transparent text-gray-400 hover:text-black transition-all cursor-pointer"
                          title="YouTube"
                        >
                          <Youtube className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 bg-black/30 p-2.5 rounded-none border border-white/5 text-center">
                    <div>
                      <p className="font-mono text-[8px] text-white/40 uppercase leading-none">Battles</p>
                      <p className="font-sans font-bold text-xs text-white mt-1">{emcee.stats.battles}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[8px] text-white/40 uppercase leading-none font-semibold">W/L Record</p>
                      <p className="font-mono font-bold text-[10px] text-accent mt-1">{emcee.stats.wins}-{emcee.stats.losses}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[8px] text-white/40 uppercase leading-none">Views</p>
                      <p className="font-sans font-bold text-xs text-white mt-1">
                        {emcee.stats.views >= 1000000 
                          ? `${(emcee.stats.views / 1000000).toFixed(1)}M` 
                          : `${(emcee.stats.views / 1000).toFixed(0)}K`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action area footer */}
              <div className="p-3 bg-black/40 border-t border-white/10 flex justify-between items-center text-xs">
                <span className="font-mono text-[9px] text-[#8e8e9a] uppercase">
                  Style: <span className="text-white font-sans font-semibold italic">{emcee.primaryStyle}</span>
                </span>
                <span className="text-accent group-hover:underline font-bold uppercase text-[9px] tracking-widest flex items-center gap-1">
                  View Profile &rarr;
                </span>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
