import { Settings } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "#/components/watch-sidebar/ui/button";
import { useAppAuth } from "#/hooks/useAppAuth";
import {
  DEFAULT_LYRICS_SIZE,
  MAX_LYRICS_SIZE,
  MIN_LYRICS_SIZE,
} from "#/hooks/watch/use-lyrics-size";
import type { LyricsViewMode } from "#/hooks/watch/use-lyrics-view-mode";
import type { McFilter } from "#/lib/battle-lyrics/mc-filter";
import type { Theme } from "#/hooks/watch/use-theme";
import { sidebarIconButton, sidebarMutedText } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";

interface SidebarSettingsProps {
  theme: Theme;
  fontScale: number;
  onFontScaleChange: (value: number) => void;
  viewMode: LyricsViewMode;
  onViewModeChange: (value: LyricsViewMode) => void;
  mcFilter: McFilter;
  mcFilterOptions: { value: McFilter; label: string }[];
  onMcFilterChange: (value: McFilter) => void;
  showRhymeHighlights: boolean;
  onShowRhymeHighlightsChange: (value: boolean) => void;
  hasRhymeTags: boolean;
}

export function SidebarSettings({
  theme,
  fontScale,
  onFontScaleChange,
  viewMode,
  onViewModeChange,
  mcFilter,
  mcFilterOptions,
  onMcFilterChange,
  showRhymeHighlights,
  onShowRhymeHighlightsChange,
  hasRhymeTags,
}: SidebarSettingsProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const { isAuthenticated, navUser } = useAppAuth();
  const displayName = navUser?.name;

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Lyrics settings"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "size-8",
          sidebarIconButton(theme),
          open && (theme === "dark" ? "bg-white/10" : "bg-zinc-100"),
        )}
      >
        <Settings className="size-4" />
      </Button>

      {open ? (
        <div
          className={cn(
            "battlerap-settings-panel absolute top-[calc(100%+0.375rem)] right-0 z-30 rounded-xl border shadow-xl backdrop-blur-xl",
            theme === "dark"
              ? "border-white/10 bg-zinc-900/95 text-white"
              : "border-zinc-200 bg-white/95 text-zinc-900",
          )}
        >
          <div className="battlerap-settings-panel-body">
            {isAuthenticated && displayName ? (
              <div className="battlerap-settings-panel-header">
                <p className="battlerap-settings-title">Account</p>
                <p
                  className={cn(
                    "battlerap-settings-description",
                    sidebarMutedText(theme),
                  )}
                >
                  Signed in as{" "}
                  <span className="font-medium text-inherit">{displayName}</span>
                </p>
              </div>
            ) : null}

            <div className="battlerap-settings-panel-header">
              <p className="battlerap-settings-title">Lyrics view</p>
              <p className={cn("battlerap-settings-description", sidebarMutedText(theme))}>
                Synced follows playback. Plain shows the full transcript.
              </p>
            </div>

            <div
              className={cn(
                "battlerap-settings-segmented flex rounded-lg p-0.5",
                theme === "dark" ? "bg-white/8" : "bg-zinc-100",
              )}
              role="radiogroup"
              aria-label="Lyrics view mode"
            >
              {(
                [
                  { value: "synced", label: "Synced" },
                  { value: "plain", label: "Plain" },
                ] as const
              ).map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={viewMode === value}
                  onClick={() => onViewModeChange(value)}
                  className={cn(
                    "flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    viewMode === value
                      ? theme === "dark"
                        ? "bg-white/15 text-white shadow-sm"
                        : "bg-white text-zinc-900 shadow-sm"
                      : sidebarMutedText(theme),
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {mcFilterOptions.length > 1 ? (
              <>
                <div className="battlerap-settings-panel-header">
                  <p className="battlerap-settings-title">MC filter</p>
                  <p
                    className={cn(
                      "battlerap-settings-description",
                      sidebarMutedText(theme),
                    )}
                  >
                    Show only one battler&apos;s bars, or everyone.
                  </p>
                </div>

                <div
                  className={cn(
                    "battlerap-settings-segmented flex flex-wrap gap-0.5 rounded-lg p-0.5",
                    theme === "dark" ? "bg-white/8" : "bg-zinc-100",
                  )}
                  role="radiogroup"
                  aria-label="MC filter"
                >
                  {mcFilterOptions.map(({ value, label }) => (
                    <button
                      key={String(value)}
                      type="button"
                      role="radio"
                      aria-checked={mcFilter === value}
                      onClick={() => onMcFilterChange(value)}
                      className={cn(
                        "min-w-0 flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                        mcFilter === value
                          ? theme === "dark"
                            ? "bg-white/15 text-white shadow-sm"
                            : "bg-white text-zinc-900 shadow-sm"
                          : sidebarMutedText(theme),
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            <div className="battlerap-settings-panel-header">
              <p className="battlerap-settings-title">Multi-syllable rhymes</p>
              <p
                className={cn(
                  "battlerap-settings-description",
                  sidebarMutedText(theme),
                )}
              >
                {hasRhymeTags
                  ? "Highlight tagged rhyme syllables with matching colors."
                  : "No rhyme tags on this battle yet."}
              </p>
            </div>

            <div
              className={cn(
                "battlerap-settings-segmented flex rounded-lg p-0.5",
                theme === "dark" ? "bg-white/8" : "bg-zinc-100",
                !hasRhymeTags && "pointer-events-none opacity-50",
              )}
              role="radiogroup"
              aria-label="Show multi-syllable rhyme highlights"
            >
              {(
                [
                  { value: true, label: "On" },
                  { value: false, label: "Off" },
                ] as const
              ).map(({ value, label }) => (
                <button
                  key={String(value)}
                  type="button"
                  role="radio"
                  aria-checked={showRhymeHighlights === value}
                  disabled={!hasRhymeTags}
                  onClick={() => onShowRhymeHighlightsChange(value)}
                  className={cn(
                    "flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    showRhymeHighlights === value
                      ? theme === "dark"
                        ? "bg-white/15 text-white shadow-sm"
                        : "bg-white text-zinc-900 shadow-sm"
                      : sidebarMutedText(theme),
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="battlerap-settings-panel-header">
              <p className="battlerap-settings-title">Lyrics size</p>
              <p className={cn("battlerap-settings-description", sidebarMutedText(theme))}>
                Adjust how large lyrics appear in the sidebar.
              </p>
            </div>

            <div className="battlerap-settings-panel-controls">
              <div className="flex items-center justify-between">
                <span className={cn("battlerap-settings-label", sidebarMutedText(theme))}>
                  Size
                </span>
                <span className="battlerap-settings-value">{fontScale}%</span>
              </div>

              <input
                type="range"
                min={MIN_LYRICS_SIZE}
                max={MAX_LYRICS_SIZE}
                step={5}
                value={fontScale}
                onChange={(event) =>
                  onFontScaleChange(Number(event.target.value))
                }
                className={cn(
                  "battlerap-range w-full cursor-pointer appearance-none bg-transparent",
                  theme === "dark" ? "accent-pink-400" : "accent-pink-600",
                )}
              />

              <div
                className={cn(
                  "battlerap-settings-hints flex justify-between",
                  sidebarMutedText(theme),
                )}
              >
                <span>Smaller</span>
                <span>Larger</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onFontScaleChange(DEFAULT_LYRICS_SIZE)}
              className={cn(
                "battlerap-settings-reset",
                theme === "dark"
                  ? "text-pink-300 hover:bg-white/10"
                  : "text-pink-600 hover:bg-zinc-100",
              )}
            >
              Reset to default
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
