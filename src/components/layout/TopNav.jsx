/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  Check,
  Compass,
  LogOut,
  Moon,
  Palette,
  Search,
  Sun,
  Trophy,
} from 'lucide-react';
import { THEME_EDITIONS } from '../../lib/themes';
import { PWAInstallButton } from '../ui/PWAInstallButton.jsx';

const NAV_TABS = [
  { id: 'login', label: 'Portal', mobileLabel: 'Portal', icon: Compass },
  { id: 'result', label: 'Analytics', mobileLabel: 'Results', icon: BarChart3 },
  { id: 'leaderboard', label: 'Leaderboard', mobileLabel: 'Ranks', icon: Trophy },
  { id: 'resources', label: 'Resources', mobileLabel: 'Study', icon: BookOpen },
];

export function TopNav({
  activeTab,
  onChangeTab,
  activeTheme,
  onSelectTheme,
  onToggleDarkMode,
  onOpenCommandPalette,
  onlineCount = 1,
  isLoggedIn = false,
  onLogout,
}) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [mobileThemeOpen, setMobileThemeOpen] = useState(false);
  const themeRef = useRef(null);
  const mobileThemeRef = useRef(null);

  useEffect(() => {
    if (!themeOpen && !mobileThemeOpen) return;
    const onDown = (e) => {
      if (themeOpen && themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
      if (
        mobileThemeOpen &&
        mobileThemeRef.current &&
        !mobileThemeRef.current.contains(e.target)
      ) {
        setMobileThemeOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setThemeOpen(false);
        setMobileThemeOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [themeOpen, mobileThemeOpen]);

  return (
    <>
      {/* DESKTOP FIXED TOP LIQUID GLASS BAR (md and above) */}
      <header className="no-print pointer-events-none fixed inset-x-0 top-3 z-40 hidden px-4 md:block lg:px-6">
        <div className="ios-liquid-glass pointer-events-auto mx-auto flex h-[52px] max-w-[1120px] items-center justify-between gap-3 rounded-full px-2.5">
          {/* Minimal Bespoke Brand Mark */}
          <button
            type="button"
            onClick={() => onChangeTab('login')}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-3 pl-1.5 transition-opacity hover:opacity-80 active:scale-[0.98]"
            aria-label="IPU Result Home"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--t-masthead)] font-display text-[11px] font-bold tracking-tight text-[var(--t-bg)]"
            >
              IR
            </span>
            <span className="font-display text-[14.5px] font-semibold tracking-[-0.02em] text-[var(--t-masthead)] whitespace-nowrap">
              IPU Result
            </span>
          </button>

          {/* Center Liquid Glass Segmented Navigation */}
          <nav
            aria-label="Primary navigation"
            className="relative flex items-center gap-0.5 rounded-full bg-[var(--t-surface-alt)]/75 p-1"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative z-10 inline-flex h-[32px] items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? 'font-semibold text-[var(--t-masthead)]'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-liquid-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="ios-liquid-pill absolute inset-0 -z-10 rounded-full"
                    />
                  )}
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utilities: Live Online + Search + Theme + Sync */}
          <div className="flex shrink-0 items-center gap-1.5">
            {/* Live Online Presence */}
            <div
              role="status"
              aria-live="polite"
              aria-label={`${onlineCount} ${onlineCount === 1 ? 'person' : 'people'} currently online`}
              title={`${onlineCount} ${onlineCount === 1 ? 'person' : 'people'} currently active`}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--t-surface-alt)]/80 px-2.5 text-[12px] text-[var(--t-text-secondary)] whitespace-nowrap select-none"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--t-success)] opacity-55" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--t-success)]" />
              </span>
              <span className="font-mono text-[12px] font-semibold text-[var(--t-masthead)] tabular-nums">
                {onlineCount}
              </span>
              <span className="hidden text-[11px] text-[var(--t-text-muted)] lg:inline">
                online
              </span>
            </div>

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Quick search"
                title="Quick search (⌘K)"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--t-surface-alt)]/80 px-2.5 text-[12px] text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-surface-hover)] hover:text-[var(--t-masthead)] active:scale-[0.96]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden font-mono text-[11px] text-[var(--t-text-muted)] xl:inline">
                  ⌘K
                </span>
              </button>
            )}

            {/* Theme Switcher Popover */}
            <div ref={themeRef} className="relative">
              <button
                type="button"
                onClick={() => setThemeOpen((prev) => !prev)}
                aria-label="Appearance and themes"
                aria-expanded={themeOpen}
                title="Appearance"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--t-surface-alt)]/80 text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-surface-hover)] hover:text-[var(--t-masthead)] active:scale-[0.95]"
              >
                {activeTheme.isDark ? (
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <AnimatePresence>
                {themeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    className="ios-liquid-glass absolute top-full right-0 z-50 mt-2.5 w-56 rounded-[20px] p-2"
                  >
                    <div className="flex items-center justify-between px-2.5 py-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--t-text-muted)]">
                        <Palette className="h-3 w-3" aria-hidden="true" />
                        Appearance
                      </span>
                      <button
                        type="button"
                        onClick={onToggleDarkMode}
                        className="text-[11px] font-semibold text-[var(--t-accent)] hover:underline"
                      >
                        {activeTheme.isDark ? 'Light' : 'Dark'}
                      </button>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      {THEME_EDITIONS.map((edition) => {
                        const selected = edition.id === activeTheme.id;
                        return (
                          <button
                            key={edition.id}
                            type="button"
                            onClick={() => {
                              onSelectTheme(edition.id);
                              setThemeOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-[12px] px-2.5 py-2 text-left text-[12px] transition-colors ${
                              selected
                                ? 'bg-[var(--t-accent-soft)] font-semibold text-[var(--t-accent)]'
                                : 'text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-masthead)]'
                            }`}
                          >
                            <span className="truncate">{edition.name}</span>
                            <span className="flex shrink-0 items-center gap-1.5">
                              <span
                                className="flex overflow-hidden rounded-full border border-[var(--t-border)]"
                                aria-hidden="true"
                              >
                                {edition.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    className="h-2.5 w-2"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </span>
                              {selected && (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PWA Install Button (auto-hides in standalone mode) */}
            <PWAInstallButton />

            {isLoggedIn && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--t-surface-alt)]/80 px-2.5 text-[12px] font-medium text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-danger)]/12 hover:text-[var(--t-danger)] active:scale-[0.96]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">Log out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE COMPACT FIXED TOP iOS TRANSLUCENT BAR (< md) */}
      <header
        className="no-print fixed inset-x-0 top-0 z-40 border-b border-[var(--t-border)] backdrop-blur-2xl md:hidden"
        style={{
          background: 'var(--t-header-bg)',
          paddingTop: 'env(safe-area-inset-top)',
        }}
      >
        <div className="flex h-[52px] items-center justify-between gap-2 px-4">
          <button
            type="button"
            onClick={() => onChangeTab('login')}
            className="inline-flex items-center gap-2 whitespace-nowrap active:scale-[0.97]"
            aria-label="IPU Result Home"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[var(--t-masthead)] font-display text-[11px] font-bold text-[var(--t-bg)]"
            >
              IR
            </span>
            <span className="font-display text-[15.5px] font-semibold tracking-[-0.02em] text-[var(--t-masthead)]">
              IPU Result
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {/* Live Online Badge */}
            <div
              role="status"
              aria-live="polite"
              aria-label={`${onlineCount} online`}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--t-surface-alt)] px-2.5 text-[11px] font-semibold text-[var(--t-masthead)] select-none"
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--t-success)] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--t-success)]" />
              </span>
              <span className="font-mono tabular-nums">{onlineCount}</span>
            </div>

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Quick search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] active:scale-[0.94]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {/* Mobile Full Appearance & Theme Picker */}
            <div ref={mobileThemeRef} className="relative">
              <button
                type="button"
                onClick={() => setMobileThemeOpen((prev) => !prev)}
                aria-label="Appearance and themes"
                aria-expanded={mobileThemeOpen}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors active:scale-[0.94] ${
                  mobileThemeOpen
                    ? 'bg-[var(--t-accent-soft)] text-[var(--t-accent)]'
                    : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)]'
                }`}
              >
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {mobileThemeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.14 }}
                    className="ios-liquid-glass absolute top-full right-0 z-50 mt-2.5 w-60 rounded-[20px] p-2"
                  >
                    <div className="flex items-center justify-between px-2.5 py-1.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--t-text-muted)]">
                        <Palette className="h-3 w-3" aria-hidden="true" />
                        Appearance
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onToggleDarkMode();
                          setMobileThemeOpen(false);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--t-accent)]"
                      >
                        {activeTheme.isDark ? (
                          <>
                            <Sun className="h-3 w-3" aria-hidden="true" />
                            <span>Light</span>
                          </>
                        ) : (
                          <>
                            <Moon className="h-3 w-3" aria-hidden="true" />
                            <span>Dark</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="mt-1 space-y-1">
                      {THEME_EDITIONS.map((edition) => {
                        const selected = edition.id === activeTheme.id;
                        return (
                          <button
                            key={edition.id}
                            type="button"
                            onClick={() => {
                              onSelectTheme(edition.id);
                              setMobileThemeOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-[12px] px-2.5 py-2.5 text-left text-[12.5px] transition-colors active:scale-[0.98] ${
                              selected
                                ? 'bg-[var(--t-accent-soft)] font-semibold text-[var(--t-accent)]'
                                : 'text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-masthead)]'
                            }`}
                          >
                            <span className="truncate">{edition.name}</span>
                            <span className="flex shrink-0 items-center gap-1.5">
                              <span
                                className="flex overflow-hidden rounded-full border border-[var(--t-border)]"
                                aria-hidden="true"
                              >
                                {edition.swatches.map((hex, i) => (
                                  <span
                                    key={i}
                                    className="h-3 w-2.5"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </span>
                              {selected && (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <PWAInstallButton compact />

            {isLoggedIn && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-danger)]/12 hover:text-[var(--t-danger)] active:scale-[0.94]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

/**
 * Floating iPhone iOS 26 Liquid Glass Bottom Tab Bar (Mobile Only)
 */
export function MobileLiquidDock({ activeTab, onChangeTab }) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print ios-safe-bottom pointer-events-none fixed inset-x-4 z-40 md:hidden"
    >
      <div className="ios-liquid-glass pointer-events-auto mx-auto grid max-w-[390px] grid-cols-4 items-center gap-1 rounded-[30px] p-1.5">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative z-10 flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-[24px] px-1 transition-transform duration-150 active:scale-[0.94] ${
                isActive
                  ? 'text-[var(--t-accent)]'
                  : 'text-[var(--t-text-secondary)]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-liquid-tab"
                  transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                  className="ios-liquid-pill absolute inset-0 -z-10 rounded-[24px]"
                />
              )}
              <Icon
                className="h-[19px] w-[19px]"
                strokeWidth={isActive ? 2.2 : 1.8}
                aria-hidden="true"
              />
              <span
                className={`text-[10.5px] leading-none tracking-[-0.01em] ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.mobileLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
