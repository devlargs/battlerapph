import type { Theme } from "#/hooks/watch/use-theme";
import { cn } from "#/lib/utils";

export function sidebarThemeClass(theme: Theme, ...classes: string[]) {
  return cn(
    theme === "dark"
      ? "bg-black/85 text-white border-white/10"
      : "bg-white/95 text-zinc-900 border-zinc-200",
    ...classes,
  );
}

export function sidebarMutedText(theme: Theme, ...classes: string[]) {
  return cn(
    theme === "dark" ? "text-white/50" : "text-zinc-500",
    ...classes,
  );
}

export function sidebarSubtleText(theme: Theme, ...classes: string[]) {
  return cn(
    theme === "dark" ? "text-white/35" : "text-zinc-400",
    ...classes,
  );
}

export function sidebarInactiveLine(theme: Theme, ...classes: string[]) {
  return cn(
    theme === "dark"
      ? "text-white/45 hover:text-white/80"
      : "text-zinc-400 hover:text-zinc-700",
    ...classes,
  );
}

export function sidebarActiveLine(theme: Theme, ...classes: string[]) {
  return cn(
    theme === "dark" ? "text-white" : "text-zinc-950",
    ...classes,
  );
}

export function sidebarSpeaker(theme: Theme, isActive: boolean, ...classes: string[]) {
  return cn(
    isActive
      ? theme === "dark"
        ? "text-pink-400/90"
        : "text-pink-600"
      : sidebarSubtleText(theme),
    ...classes,
  );
}

export function sidebarMcSpeaker(
  theme: Theme,
  mcIndex: number | null,
  isActive: boolean,
  ...classes: string[]
) {
  if (mcIndex === 0) {
    return cn(
      isActive
        ? theme === "dark"
          ? "text-amber-400"
          : "text-amber-600"
        : theme === "dark"
          ? "text-amber-400/70"
          : "text-amber-600/80",
      ...classes,
    );
  }

  if (mcIndex === 1) {
    return cn(
      isActive
        ? theme === "dark"
          ? "text-sky-400"
          : "text-sky-600"
        : theme === "dark"
          ? "text-sky-400/70"
          : "text-sky-600/80",
      ...classes,
    );
  }

  return cn(
    isActive
      ? theme === "dark"
        ? "text-white/80"
        : "text-zinc-700"
      : sidebarMutedText(theme),
    ...classes,
  );
}

export function sidebarIconButton(theme: Theme, ...classes: string[]) {
  return cn(
    theme === "dark"
      ? "text-white/70 hover:bg-white/10 hover:text-white focus-visible:ring-white/30"
      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-zinc-300",
    ...classes,
  );
}
