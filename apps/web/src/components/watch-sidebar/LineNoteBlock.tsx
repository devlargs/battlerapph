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
        "battlerap-line-note mt-2 space-y-1 rounded-none border-l-2 border-line-strong px-3 py-2",
        "bg-surface-2",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex rounded-none px-2 py-0.5 text-2xs font-semibold uppercase tracking-label",
          "bg-mc-3/15 text-mc-3",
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
