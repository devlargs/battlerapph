/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@tanstack/react-router';
import { Menu, Search, X } from 'lucide-react';
import { ACCOUNT_LINKS, AccountMenu } from '#/components/AccountMenu';
import ThemeToggle from '#/components/ThemeToggle';
import { UserAvatar } from '#/components/ui/UserAvatar';
import { useOmnisearch } from '#/hooks/use-omnisearch';
import { DataError } from '@battlerapph/data';

const OmnisearchResultsPanel = lazy(() => import('#/components/OmnisearchResults'));

interface NavigationProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: { email: string; name: string; image: string | null; initials: string } | null;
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
  const { results: search, lines: lineSearch } = useOmnisearch(searchQuery);
  const {
    data: searchResults,
    isLoading: isSearchLoading,
    isError: isSearchError,
    error: searchError,
  } = search;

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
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

  useEffect(() => {
    setIsMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (isSearchOpen) setIsMenuOpen(false);
  }, [isSearchOpen]);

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
    searchError instanceof DataError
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
    { id: 'nav-tournaments', mobId: 'mob-nav-tournaments', to: '/tournaments', label: 'Tournaments' },
    { id: 'nav-locations', mobId: 'mob-nav-locations', to: '/locations', label: 'Venues' },
    { id: 'nav-leagues', mobId: 'mob-nav-leagues', to: '/leagues', label: 'Leagues' },
  ] as const;

  const desktopNavClass = (path: string) =>
    `relative flex h-14 items-center whitespace-nowrap px-2 font-display text-base font-semibold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out xl:px-3 ${
      isActive(path)
        ? 'text-fg after:absolute after:inset-x-2 xl:after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-accent'
        : 'text-fg-muted hover:text-fg'
    }`;

  const mobileNavClass = (path: string) =>
    `flex min-h-[52px] items-center border-l-[3px] px-4 py-3 font-display text-2xl font-bold uppercase transition-colors duration-[--dur-fast] ease-out ${
      isActive(path)
        ? 'border-accent bg-accent-soft text-fg'
        : 'border-transparent text-fg-muted hover:bg-surface hover:text-fg'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line-strong bg-bg">
      {isSearchOpen && createPortal(
        <div
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col bg-overlay px-3 pt-[8vh] animate-in fade-in duration-150 sm:px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="mx-auto flex max-h-[80vh] w-full max-w-3xl cursor-default flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border-2 border-fg bg-surface">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
              <input
                ref={overlayInputRef}
                type="text"
                aria-label="Search the archive"
                placeholder="Search battles, emcees, events, verses…"
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full bg-transparent py-4 pl-11 pr-24 font-sans text-lg text-fg outline-none"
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
              <div className="mt-2 flex-1 overflow-y-auto border border-line-strong bg-surface animate-in fade-in duration-150">
                <Suspense fallback={null}>
                  <OmnisearchResultsPanel
                    query={trimmedQuery}
                    results={searchResults}
                    lines={{
                      pages: lineSearch.data?.pages,
                      isLoading: lineSearch.isLoading,
                      isError: lineSearch.isError,
                      hasMore: lineSearch.hasNextPage,
                      isLoadingMore: lineSearch.isFetchingNextPage,
                      loadMore: () => void lineSearch.fetchNextPage(),
                    }}
                    isLoading={isSearchLoading}
                    isError={isSearchError}
                    errorMessage={searchErrorMessage}
                    onNavigate={onNavigate}
                    onClose={closeSearch}
                  />
                </Suspense>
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
        <div className="flex h-14 items-center gap-3">

          <Link
            id="nav-logo-btn"
            to="/"
            onClick={closeSearch}
            className="group shrink-0 text-left"
          >
            <span className="flex items-center gap-1.5 font-display text-2xl font-extrabold uppercase leading-none tracking-[0.01em] text-fg">
              Battle Rap
              <span className="bg-accent px-1.5 pb-0.5 pt-1 leading-none text-accent-fg">PH</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="ml-4 hidden items-center lg:flex">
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

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="hidden h-9 w-56 items-center gap-2 border border-line-strong bg-surface pl-3 pr-1.5 text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:text-fg md:flex lg:hidden xl:flex"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-sm">Search the archive</span>
              <kbd aria-hidden="true" className="tnum ml-auto border border-line px-1.5 py-0.5 text-2xs text-fg-subtle">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search the archive"
              className="flex h-9 w-9 items-center justify-center border border-line-strong text-fg-muted transition-colors hover:border-fg hover:text-fg md:hidden lg:flex xl:hidden"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <ThemeToggle />

            {user ? (
              <div className="hidden items-center gap-2 lg:flex">
                <AccountMenu
                  image={user.image}
                  initials={user.initials}
                  onFollow={closeSearch}
                />
                <button
                  type="button"
                  onClick={onLogout}
                  className="whitespace-nowrap border border-line px-2.5 py-1.5 text-xs font-semibold uppercase tracking-label text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="hidden h-9 whitespace-nowrap bg-fg px-3.5 font-display text-base font-bold uppercase tracking-[0.04em] text-fg-inverse transition-colors duration-[--dur-fast] ease-out hover:bg-accent hover:text-accent-fg lg:block"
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
              className="flex h-9 w-9 items-center justify-center border border-line-strong text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:text-fg lg:hidden"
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

      {isMenuOpen ? (
        <>
          <div
            className="fixed inset-x-0 bottom-0 top-14 z-40 bg-overlay lg:hidden"
            onClick={closeMenu}
            aria-hidden="true"
          />

          <div
            id="mobile-menu"
            ref={menuPanelRef}
            className="relative z-50 max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line-strong bg-bg lg:hidden"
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
                  <nav aria-label="Account" className="flex flex-col border border-line">
                    {ACCOUNT_LINKS.map(({ to, label }) => (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => {
                          closeSearch();
                          setIsMenuOpen(false);
                        }}
                        className="group flex min-h-[52px] items-center gap-3 border-line px-4 py-2 text-xs font-semibold uppercase tracking-label transition-colors [&:not(:first-child)]:border-t"
                        activeProps={{ className: 'bg-accent-soft text-fg' }}
                        inactiveProps={{ className: 'text-fg-muted hover:bg-surface hover:text-fg' }}
                      >
                        {to === '/account/settings' ? (
                          <UserAvatar image={user.image} initials={user.initials} />
                        ) : null}
                        {label}
                      </Link>
                    ))}
                  </nav>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      onLogout();
                    }}
                    className="border border-line px-4 py-3 text-left text-xs font-semibold uppercase tracking-label text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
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
                  className="bg-accent px-4 py-3 font-display text-lg font-bold uppercase text-accent-fg transition-colors duration-[--dur-fast] ease-out hover:bg-accent-hover"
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
