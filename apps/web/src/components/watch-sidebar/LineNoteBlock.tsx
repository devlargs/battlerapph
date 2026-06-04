import { LINE_NOTE_LABELS } from "#/lib/watch-sidebar/line-notes";
import { sidebarMutedText } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { Theme } from "#/hooks/watch/use-theme";
import type { LineNote } from "#/types/watch/battle";

interface LineNoteBlockProps {
  theme: Theme;
  note: LineNote;
  className?: string;
}

export function LineNoteBlock({ theme, note, className }: LineNoteBlockProps) {
  return (
    <div
      className={cn(
        "battlerap-line-note mt-2 space-y-1 rounded-xl px-3 py-2",
        theme === "dark" ? "bg-white/[0.06]" : "bg-zinc-100/90",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex rounded-full px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide",
          theme === "dark"
            ? "bg-violet-500/20 text-violet-200/90"
            : "bg-violet-100 text-violet-800",
        )}
      >
        {LINE_NOTE_LABELS[note.kind]}
      </span>
      <p
        className={cn(
          "text-sm leading-relaxed sm:text-[0.9rem]",
          sidebarMutedText(theme),
        )}
      >
        {note.text}
      </p>
    </div>
  );
}
