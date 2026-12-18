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
        "battlerap-line-note mt-2 space-y-1.5 rounded-none border border-line border-l-[3px] border-l-mc-3 px-3 py-2.5",
        "bg-surface-2",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex font-display text-sm font-bold uppercase leading-none tracking-[0.04em]",
          "text-mc-3",
        )}
      >
        {LINE_NOTE_LABELS[note.kind]}
      </span>
      <p
        className={cn(
          "text-sm leading-relaxed sm:text-[0.9375rem]",
          sidebarMutedText(theme),
        )}
      >
        {note.text}
      </p>
    </div>
  );
}
