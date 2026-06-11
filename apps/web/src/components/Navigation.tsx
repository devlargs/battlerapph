/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import { Search, Swords } from 'lucide-react';
import OmnisearchResultsPanel from '#/components/OmnisearchResults';
import { useOmnisearch } from '#/hooks/use-omnisearch';
import { OmnisearchError } from '#/services/meilisearch/omnisearch';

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
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const trimmedQuery = searchQuery.trim();
  const {
    data: searchResults,
    isLoading: isSearchLoading,
    isError: isSearchError,
    error: searchError,
  } = useOmnisearch(searchQuery);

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

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    clearSearch();
  };

  const searchErrorMessage =
    searchError instanceof OmnisearchError
      ? searchError.message
      : searchError instanceof Error
        ? searchError.message
        : undefined;

  const isActive = (path: string) => {
    if (path === '/' && currentPath === '/') return true;
    if (path !== '/' && currentPath.startsWith(path)) return true;
    return false;
  };

  const navItems = [
    { id: 'nav-home', mobId: 'mob-nav-home', to: '/', label: 'Home' },
    { id: 'nav-emcees', mobId: 'mob-nav-emcees', to: '/emcees', label: 'Emcees' },
    { id: 'nav-battles', mobId: 'mob-nav-battles', to: '/battles', label: 'Battles' },
    { id: 'nav-events', mobId: 'mob-nav-events', to: '/events', label: 'Events' },
    { id: 'nav-stats', mobId: 'mob-nav-stats', to: '/stats', label: 'Stats' },
    { id: 'nav-blog', mobId: 'mob-nav-blog', to: '/blog', label: 'Blog' },
  ] as const;

  const desktopNavClass = (path: string) =>
    `px-1 py-1 font-sans text-xs uppercase tracking-widest font-semibold transition-all ${
      isActive(path) ? 'text-accent border-b-2 border-accent' : 'text-white/60 hover:text-white'
    }`;

  const mobileNavClass = (path: string) =>
    `flex-1 text-center py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-colors ${
      isActive(path) ? 'text-accent' : 'text-gray-400'
    }`;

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
            {trimmedQuery && (
              <div className="flex-1 overflow-y-auto pr-2 divide-y divide-white/10 bg-[#0E0E11]/95 border border-white/10 p-4 sm:p-6 rounded-lg shadow-2xl animate-in slide-in-from-top-4 duration-200">
                <OmnisearchResultsPanel
                  query={trimmedQuery}
                  results={searchResults}
                  isLoading={isSearchLoading}
                  isError={isSearchError}
                  errorMessage={searchErrorMessage}
                  onNavigate={onNavigate}
                  onClose={closeSearch}
                />
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo / Title Area */}
          <Link
            id="nav-logo-btn"
            to="/"
            onClick={closeSearch}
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
          </Link>

          {/* Navigation Items */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map(({ id, to, label }) => (
              <Link
                key={id}
                id={id}
                to={to}
                onClick={closeSearch}
                className={desktopNavClass(to)}
              >
                {label}
              </Link>
            ))}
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
                  <Link
                    to="/account/settings"
                    onClick={closeSearch}
                    className="text-[9px] font-mono tracking-wider font-extrabold text-accent uppercase hover:underline cursor-pointer"
                  >
                    {user.name}
                  </Link>
                  <span className="text-[7px] font-sans text-gray-500 uppercase">Archive Judge</span>
                </div>
                <Link
                  to="/account/settings"
                  onClick={closeSearch}
                  className="hidden sm:block px-2.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:text-accent text-[9px] font-mono font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Settings
                </Link>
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
        {navItems.map(({ mobId, to, label }) => (
          <Link
            key={mobId}
            id={mobId}
            to={to}
            onClick={closeSearch}
            className={mobileNavClass(to)}
          >
            {label}
          </Link>
        ))}
      </div>
    </header>
  );
}
