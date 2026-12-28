import type { VoiceOutcome } from "@battlerapph/data";
import type { Theme } from "#/hooks/watch/use-theme";
import { cn } from "#/lib/utils";


export function sidebarThemeClass(theme: Theme, ...classes: string[]) {
  return cn(
    `brp-theme-${theme}`,
    "bg-surface text-fg border-line",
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
  return cn("text-fg-muted hover:text-fg", ...classes);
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

export function sidebarMcSpeaker(
  theme: Theme,
  outcome: VoiceOutcome | null,
  isActive: boolean,
  ...classes: string[]
) {
  if (outcome === "won") {
    return cn(isActive ? "text-mc-1" : "text-mc-1/80", ...classes);
  }

  if (outcome === "lost") {
    return cn(isActive ? "text-mc-2" : "text-mc-2/80", ...classes);
  }

  return cn(isActive ? "text-fg" : sidebarMutedText(theme), ...classes);
}

export function sidebarIconButton(_theme: Theme, ...classes: string[]) {
  return cn(
    "text-fg-muted hover:bg-surface-2 hover:text-fg",
    ...classes,
  );
}
