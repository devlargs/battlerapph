/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, Swords, User, Calendar, Newspaper, Flame, ExternalLink, X } from 'lucide-react';
import { EMCEES, BATTLES, EVENTS } from '../data';

interface NavigationProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: { email: string; name: string } | null;
  onLoginClick: () => void;
  onLogout: () => void;
}

export default function Navigation({ 
  currentPath, 
  onNavigate,
  user,
  onLoginClick,
  onLogout
}: NavigationProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const overlayInputRef = useRef<HTMLInputElement>(null);

  // Focus input and add body class when overlay opens
  useEffect(() => {
    if (isSearchOpen) {
      document.body.classList.add('search-open');
      setTimeout(() => {
        overlayInputRef.current?.focus();
      }, 50);
    } else {
      document.body.classList.remove('search-open');
    }
    return () => {
      document.body.classList.remove('search-open');
    };
  }, [isSearchOpen]);

  // Escape key to close search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close search suggestions on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowSuggestions(true);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setShowSuggestions(false);
  };

  // Filter items based on query
  const q = searchQuery.toLowerCase().trim();
  const matchedEmcees = q ? EMCEES.filter(e => e.name.toLowerCase().includes(q)) : [];
  const matchedBattles = q ? BATTLES.filter(b => b.title.toLowerCase().includes(q)) : [];
  const matchedEvents = q ? EVENTS.filter(ev => ev.name.toLowerCase().includes(q) || ev.league.toLowerCase().includes(q)) : [];

  // Match specific lines/verses
  const matchedVerses: Array<{ battleId: string; emceeName: string; line: string; timestamp: number }> = [];
  if (q && q.length > 2) {
    BATTLES.forEach(battle => {
      battle.rounds.forEach(round => {
        round.segments.forEach(seg => {
          if (seg.text.toLowerCase().includes(q)) {
            const emcee = EMCEES.find(e => e.id === seg.speakerId);
            matchedVerses.push({
              battleId: battle.id,
              emceeName: emcee ? emcee.name : 'Unknown',
              line: seg.text,
              timestamp: seg.timestamp
            });
          }
        });
      });
    });
  }

  const hasResults = matchedEmcees.length > 0 || matchedBattles.length > 0 || matchedEvents.length > 0 || matchedVerses.length > 0;

  const navigateTo = (path: string) => {
    onNavigate(path);
    clearSearch();
  };

  const isActive = (path: string) => {
    if (path === '/' && currentPath === '/') return true;
    if (path !== '/' && currentPath.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="keep-dark sticky top-0 z-50 bg-[#0A0A0A]/95 border-b border-white/10 backdrop-blur-md">
      {/* Fullscreen Search Overlay with Blurred Backdrop rendered via Portal */}
      {isSearchOpen && createPortal(
        <div 
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-md flex flex-col pt-[12vh] px-4 animate-in fade-in duration-200 cursor-pointer keep-dark"
          onClick={() => setIsSearchOpen(false)}
        >
          <div 
            className="w-full max-w-2xl mx-auto flex flex-col max-h-[75vh] cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Centered Large Input conforming to mockup */}
            <div className="relative mb-6 shadow-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                ref={overlayInputRef}
                type="text"
                placeholder="Search battle rap verses..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full bg-[#121214] border border-white/10 rounded-lg pl-12 pr-12 py-4 text-sm sm:text-base text-white placeholder-gray-500 focus:outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/40 transition-all font-sans"
              />
              {searchQuery ? (
                <button
                  onClick={clearSearch}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono text-gray-400 hover:text-white uppercase tracking-wider font-bold cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest hidden sm:block">
                    ESC to close
                  </span>
                </div>
              )}
            </div>

            {/* Dynamic Results inside Overlay - only displays if searchQuery is present */}
            {searchQuery && (
              <div className="flex-1 overflow-y-auto pr-2 divide-y divide-white/10 bg-[#0E0E11]/95 border border-white/10 p-4 sm:p-6 rounded-lg shadow-2xl animate-in slide-in-from-top-4 duration-200">
                {!hasResults ? (
                  <div className="py-12 text-center text-gray-500 font-sans text-xs uppercase tracking-widest">
                    No matches found for "<span className="text-gray-300 font-semibold">{searchQuery}</span>"
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Emcees Section */}
                    {matchedEmcees.length > 0 && (
                      <div className="py-2 border-none">
                        <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
                          Emcees ({matchedEmcees.length})
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {matchedEmcees.map(emcee => (
                            <button
                              key={emcee.id}
                              onClick={() => {
                                navigateTo(`/emcees/${emcee.id}`);
                                setIsSearchOpen(false);
                              }}
                              className="w-full flex items-center gap-3 p-2 text-left bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 cursor-pointer"
                            >
                              <img
                                src={emcee.avatar}
                                alt={emcee.name}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-none object-cover border border-white/10"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-sans font-semibold text-xs text-white group-hover:text-accent transition-colors truncate uppercase">
                                  {emcee.name}
                                </p>
                                <p className="font-mono text-[9px] text-white/40 uppercase">
                                  {emcee.location} • {emcee.stats.battles} Battles
                                </p>
                              </div>
                              <User className="w-4 h-4 text-white/30 group-hover:text-white shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Battles Section */}
                    {matchedBattles.length > 0 && (
                      <div className="py-2 border-none">
                        <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
                          Battles ({matchedBattles.length})
                        </span>
                        <div className="space-y-1">
                          {matchedBattles.map(battle => (
                            <button
                              key={battle.id}
                              onClick={() => {
                                navigateTo(`/battles/${battle.id}`);
                                setIsSearchOpen(false);
                              }}
                              className="w-full flex items-center justify-between gap-3 p-3 text-left bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 bg-accent/5 border border-accent/25 flex items-center justify-center shrink-0">
                                  <Swords className="w-4 h-4 text-accent" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-sans font-semibold text-xs text-white group-hover:text-accent transition-colors truncate uppercase">
                                    {battle.title}
                                  </p>
                                  <p className="font-mono text-[9px] text-white/40 truncate uppercase">
                                    {battle.league} • {battle.views.toLocaleString()} views
                                  </p>
                                </div>
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-white shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Events Section */}
                    {matchedEvents.length > 0 && (
                      <div className="py-2 border-none">
                        <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
                          Events ({matchedEvents.length})
                        </span>
                        <div className="space-y-1">
                          {matchedEvents.map(ev => (
                            <button
                              key={ev.id}
                              onClick={() => {
                                navigateTo(`/events/${ev.id}`);
                                setIsSearchOpen(false);
                              }}
                              className="w-full flex items-center justify-between gap-3 p-3 text-left bg-white/5 hover:bg-white/10 transition-colors group border border-white/5 cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-8 h-8 bg-accent/5 border border-accent/25 flex items-center justify-center shrink-0">
                                  <Calendar className="w-4 h-4 text-accent" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-sans font-semibold text-xs text-white group-hover:text-accent transition-colors truncate uppercase">
                                    {ev.name}
                                  </p>
                                  <p className="font-mono text-[9px] text-white/40 uppercase">
                                    {ev.league} • {ev.venue}
                                  </p>
                                </div>
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-white shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Verse / Lyrics Search */}
                    {matchedVerses.length > 0 && (
                      <div className="py-2 border-none">
                        <span className="font-mono text-[10px] tracking-widest text-accent uppercase px-1 mb-2 block font-extrabold">
                          Lyrics Match ({matchedVerses.length})
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {matchedVerses.slice(0, 10).map((v, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                navigateTo(`/battles/${v.battleId}?t=${v.timestamp}`);
                                setIsSearchOpen(false);
                              }}
                              className="w-full p-3 text-left bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group block cursor-pointer"
                            >
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-sans font-black text-[10px] text-accent uppercase">
                                  {v.emceeName}
                                </span>
                                <span className="font-mono text-[8px] bg-white/5 px-1.5 py-0.5 rounded-none text-gray-400 group-hover:bg-accent/20 group-hover:text-white">
                                  JUMP TO {Math.floor(v.timestamp / 60)}:{(v.timestamp % 60).toString().padStart(2, '0')}
                                </span>
                              </div>
                              <p className="font-sans text-xs text-gray-300 line-clamp-2 italic group-hover:text-white transition-colors">
                                "{v.line}"
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo / Title Area */}
          <button 
            id="nav-logo-btn"
            onClick={() => navigateTo('/')}
            className="flex items-center gap-2 cursor-pointer focus:outline-none group text-left"
          >
            <div className="p-2 bg-accent/5 rounded-none border border-accent/20 group-hover:bg-accent/20 transition-all">
              <Swords className="w-5 h-5 text-accent" />
            </div>
            <div>
              <span className="font-serif italic font-bold text-2xl tracking-tighter text-white block">
                Battle Rap <span className="text-accent italic font-bold">PH</span>
              </span>
              <span className="font-mono text-[8px] tracking-widest text-[#888888] uppercase block leading-none">
                Premium Transcripts & Analytics
              </span>
            </div>
          </button>

          {/* Navigation Items */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              id="nav-home"
              onClick={() => navigateTo('/')}
              className={`px-1 py-1 font-sans text-xs uppercase tracking-widest font-semibold transition-all ${
                isActive('/') ? 'text-accent border-b-2 border-accent' : 'text-white/60 hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              id="nav-emcees"
              onClick={() => navigateTo('/emcees')}
              className={`px-1 py-1 font-sans text-xs uppercase tracking-widest font-semibold transition-all ${
                isActive('/emcees') ? 'text-accent border-b-2 border-accent' : 'text-white/60 hover:text-white'
              }`}
            >
              Emcees
            </button>
            <button
              id="nav-battles"
              onClick={() => navigateTo('/battles')}
              className={`px-1 py-1 font-sans text-xs uppercase tracking-widest font-semibold transition-all ${
                isActive('/battles') ? 'text-accent border-b-2 border-accent' : 'text-white/60 hover:text-white'
              }`}
            >
              Battles
            </button>
            <button
              id="nav-events"
              onClick={() => navigateTo('/events')}
              className={`px-1 py-1 font-sans text-xs uppercase tracking-widest font-semibold transition-all ${
                isActive('/events') ? 'text-accent border-b-2 border-accent' : 'text-white/60 hover:text-white'
              }`}
            >
              Events
            </button>
            <button
              id="nav-blog"
              onClick={() => navigateTo('/blog')}
              className={`px-1 py-1 font-sans text-xs uppercase tracking-widest font-semibold transition-all ${
                isActive('/blog') ? 'text-accent border-b-2 border-accent' : 'text-white/60 hover:text-white'
              }`}
            >
              Blog
            </button>
          </nav>

          {/* Omni Search & Action Controls Section */}
          <div className="flex items-center gap-3">
            {/* Search Icon Trigger for Fullscreen Blur Overlay */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-1.5 hover:bg-white/5 border border-transparent hover:border-white/10 rounded-none text-gray-400 hover:text-accent transition-all cursor-pointer"
              title="Search Archives (Press Enter / Search)"
            >
              <Search className="w-4 h-4 text-gray-400" />
            </button>

            {/* User Session Buttons */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex flex-col items-end leading-none">
                  <button
                    type="button"
                    onClick={() => navigateTo('/account/settings')}
                    className="text-[9px] font-mono tracking-wider font-extrabold text-accent uppercase hover:underline cursor-pointer"
                  >
                    {user.name}
                  </button>
                  <span className="text-[7px] font-sans text-gray-500 uppercase">Archive Judge</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('/account/settings')}
                  className="hidden sm:block px-2.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-accent text-[9px] font-mono font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Settings
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-2.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-accent text-[9px] font-mono font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="px-3 py-1.5 bg-accent text-black hover:bg-accent/90 text-[9px] font-sans font-black uppercase tracking-wider leading-none transition-all cursor-pointer shrink-0"
              >
                Log In
              </button>
            )}
          </div>
          
        </div>
      </div>

      {/* Mobile nav indicator bar */}
      <div className="flex md:hidden bg-[#0A0A0A] border-t border-white/10 divide-x divide-white/10">
        <button id="mob-nav-home" onClick={() => navigateTo('/')} className={`flex-1 text-center py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${isActive('/') ? 'text-accent' : 'text-gray-400'}`}>Home</button>
        <button id="mob-nav-emcees" onClick={() => navigateTo('/emcees')} className={`flex-1 text-center py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${isActive('/emcees') ? 'text-accent' : 'text-gray-400'}`}>Emcees</button>
        <button id="mob-nav-battles" onClick={() => navigateTo('/battles')} className={`flex-1 text-center py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${isActive('/battles') ? 'text-accent' : 'text-gray-400'}`}>Battles</button>
        <button id="mob-nav-events" onClick={() => navigateTo('/events')} className={`flex-1 text-center py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${isActive('/events') ? 'text-accent' : 'text-gray-400'}`}>Events</button>
        <button id="mob-nav-blog" onClick={() => navigateTo('/blog')} className={`flex-1 text-center py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${isActive('/blog') ? 'text-accent' : 'text-gray-400'}`}>Blog</button>
      </div>
    </header>
  );
}
