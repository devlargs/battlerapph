import type { Theme } from "#/hooks/watch/use-theme";
import { cn } from "#/lib/utils";

/**
 * The watch sidebar keeps its own light/dark toggle, independent of the app
 * theme. `sidebarThemeClass` stamps `.brp-theme-<theme>` on a panel root, which
 * re-scopes the whole token set from tokens.css onto that subtree — so every
 * helper below can use plain semantic tokens with no per-theme branching.
 */

export function sidebarThemeClass(theme: Theme, ...classes: string[]) {
  return cn(
    `brp-theme-${theme}`,
    "bg-surface/90 text-fg border-line",
    ...classes,
  );
}

export function sidebarMutedText(_theme: Theme, ...classes: string[]) {
  return cn("text-fg-muted", ...classes);
}

export function sidebarSubtleText(_theme: Theme, ...classes: string[]) {
  return cn("text-fg-subtle", ...classes);
}

export function sidebarInactiveLine(_theme: Theme, ...classes: string[]) {
  return cn("text-fg-subtle hover:text-fg-muted", ...classes);
}

export function sidebarActiveLine(_theme: Theme, ...classes: string[]) {
  return cn("text-fg", ...classes);
}

export function sidebarSpeaker(
  theme: Theme,
  isActive: boolean,
  ...classes: string[]
) {
  return cn(isActive ? "text-accent" : sidebarSubtleText(theme), ...classes);
}

/** Per-emcee identity colour. Slots are tokenised so both themes stay legible. */
export function sidebarMcSpeaker(
  theme: Theme,
  mcIndex: number | null,
  isActive: boolean,
  ...classes: string[]
) {
  if (mcIndex === 0) {
    return cn(isActive ? "text-mc-1" : "text-mc-1/70", ...classes);
  }

  if (mcIndex === 1) {
    return cn(isActive ? "text-mc-2" : "text-mc-2/70", ...classes);
  }

  return cn(isActive ? "text-fg" : sidebarMutedText(theme), ...classes);
}

export function sidebarIconButton(_theme: Theme, ...classes: string[]) {
  return cn(
    "text-fg-muted hover:bg-surface-2 hover:text-fg focus-visible:ring-focus",
    ...classes,
  );
}
