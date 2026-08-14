/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import { Menu, Search, X } from 'lucide-react';
import OmnisearchResultsPanel from '#/components/OmnisearchResults';
import ThemeToggle from '#/components/ThemeToggle';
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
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

  // Escape to close; ⌘K / Ctrl-K to open (the trigger advertises the shortcut)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        // Send focus back to the trigger rather than stranding it on a hidden
        // element — otherwise the next Tab restarts from the top of the page.
        setIsMenuOpen((open) => {
          if (open) menuButtonRef.current?.focus();
          return false;
        });
      }
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsMenuOpen(false);
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // A route change means the menu did its job — close it.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [currentPath]);

  // The menu and the search overlay must never be open together.
  useEffect(() => {
    if (isSearchOpen) setIsMenuOpen(false);
  }, [isSearchOpen]);

  // Lock the page behind the sheet, and move focus into it on open.
  useEffect(() => {
    if (!isMenuOpen) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const firstLink = menuPanelRef.current?.querySelector<HTMLElement>(
      'a, button',
    );
    firstLink?.focus();

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isMenuOpen]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  };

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
    { id: 'nav-locations', mobId: 'mob-nav-locations', to: '/locations', label: 'Locations' },
    // /stats and /blog still exist as routes and are still linked from the
    // footer and the homepage — they are just off the primary nav for now.
  ] as const;

  const desktopNavClass = (path: string) =>
    `relative whitespace-nowrap py-1 font-sans text-2xs font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out ${
      isActive(path)
        ? 'text-fg after:absolute after:-bottom-[calc(var(--space-sm)+1px)] after:left-0 after:h-[2px] after:w-full after:bg-accent'
        : 'text-fg-muted hover:text-fg'
    }`;

  // Stacked rows in the sheet: 44px minimum target, accent bar on the active
  // item rather than an underline.
  const mobileNavClass = (path: string) =>
    `flex min-h-[44px] items-center border-l-2 px-4 py-3 text-sm font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out ${
      isActive(path)
        ? 'border-accent bg-accent-soft text-fg'
        : 'border-transparent text-fg-muted hover:bg-surface hover:text-fg'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line-strong bg-bg/95 backdrop-blur-md">
      {/* Fullscreen search overlay, rendered via portal */}
      {isSearchOpen && createPortal(
        <div
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col bg-overlay px-4 pt-[10vh] backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="mx-auto flex max-h-[80vh] w-full max-w-3xl cursor-default flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border border-line-strong bg-surface shadow-lg">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
              <input
                ref={overlayInputRef}
                type="text"
                aria-label="Search the archive"
                placeholder="Search battles, emcees, events, verses…"
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full bg-transparent py-4 pl-11 pr-24 font-sans text-base text-fg outline-none"
              />
              <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
                {searchQuery ? (
                  <button
                    onClick={clearSearch}
                    className="label text-fg-muted transition-colors hover:text-fg"
                  >
                    Clear
                  </button>
                ) : null}
                <button
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="flex h-7 w-7 items-center justify-center border border-line text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {trimmedQuery ? (
              <div className="mt-3 flex-1 overflow-y-auto border border-line bg-surface shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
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
            ) : (
              <p className="label mt-3 text-fg-subtle">
                Press Esc to close
              </p>
            )}
          </div>
        </div>,
        document.body
      )}

      <div className="shell">
        <div className="flex h-16 items-center gap-4">

          {/* Wordmark */}
          <Link
            id="nav-logo-btn"
            to="/"
            onClick={closeSearch}
            className="group shrink-0 text-left"
          >
            {/* No fill, no box — one weight of type over a signal rule. */}
            <span className="block border-b-2 border-accent pb-1 font-display text-xl leading-none text-fg sm:text-2xl">
              Battle Rap PH
            </span>
            <span className="label mt-1.5 hidden leading-none text-fg-subtle sm:block">
              Battle Archive &amp; Lyric Database
            </span>
          </Link>

          {/* Primary nav */}
          <nav aria-label="Primary" className="ml-auto hidden items-center gap-6 lg:flex">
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

          {/* Search trigger + controls */}
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search the archive"
              className="hidden items-center gap-2 border border-line bg-surface py-1.5 pl-3 pr-2 text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-line-strong hover:text-fg md:flex"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-xs">Search archive</span>
              <kbd className="tnum ml-2 border border-line px-1.5 py-0.5 text-2xs text-fg-subtle">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search the archive"
              className="flex h-8 w-8 items-center justify-center border border-line text-fg-muted transition-colors hover:border-line-strong hover:text-fg md:hidden"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <ThemeToggle />

            {/* Auth is desktop-only in the bar; on mobile it lives in the sheet
                so four controls plus the wordmark cannot overflow at 360px. */}
            {user ? (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  to="/account/settings"
                  onClick={closeSearch}
                  className="max-w-[10rem] truncate border border-line px-2.5 py-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className="whitespace-nowrap border border-line px-2.5 py-1.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="hidden whitespace-nowrap bg-accent px-3 py-1.5 text-2xs font-black uppercase tracking-label text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover lg:block"
              >
                Log in
              </button>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              className="flex h-8 w-8 items-center justify-center border border-line text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-line-strong hover:text-fg lg:hidden"
            >
              {isMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / tablet sheet. Drops from under the bar; the scrim covers the
          rest of the viewport so a tap anywhere outside dismisses it. */}
      {isMenuOpen ? (
        <>
          <div
            className="fixed inset-x-0 bottom-0 top-16 z-40 bg-overlay backdrop-blur-sm lg:hidden"
            onClick={closeMenu}
            aria-hidden="true"
          />

          <div
            id="mobile-menu"
            ref={menuPanelRef}
            className="relative z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line-strong bg-bg lg:hidden"
          >
            <nav aria-label="Primary" className="shell flex flex-col py-2">
              {navItems.map(({ mobId, to, label }) => (
                <Link
                  key={mobId}
                  id={mobId}
                  to={to}
                  onClick={() => {
                    closeSearch();
                    setIsMenuOpen(false);
                  }}
                  className={mobileNavClass(to)}
                >
                  {label}
                </Link>
              ))}
            </nav>

            <div className="shell flex flex-col gap-2 border-t border-line py-4">
              {user ? (
                <>
                  <Link
                    to="/account/settings"
                    onClick={() => {
                      closeSearch();
                      setIsMenuOpen(false);
                    }}
                    className="truncate border border-line px-4 py-3 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                  >
                    {user.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLogout();
                    }}
                    className="border border-line px-4 py-3 text-left text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onLoginClick();
                  }}
                  className="bg-accent px-4 py-3 text-2xs font-black uppercase tracking-label text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
                >
                  Log in
                </button>
              )}
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
