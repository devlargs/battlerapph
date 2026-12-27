import { Loader2, PenLine } from "lucide-react";

import { formatTimestamp } from "@battlerapph/utils";
import { Button } from "#/components/watch-sidebar/ui/button";
import type { Theme } from "#/hooks/watch/use-theme";
import { sidebarIconButton } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { LyricLine } from "#/types/watch/battle";

export function LineCorrectionButton({
  theme,
  line,
  onCorrect,
  className,
}: {
  theme: Theme;
  line: LyricLine;
  onCorrect: (line: LyricLine) => void;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      data-line-action=""
      aria-label={`Suggest correction for line at ${formatTimestamp(line.timestamp)}`}
      onClick={(event) => {
        event.stopPropagation();
        onCorrect(line);
      }}
      className={cn(
        "absolute size-11 rounded-none md:size-9",
        sidebarIconButton(theme),
        className,
      )}
    >
      <PenLine className="size-4" aria-hidden />
    </Button>
  );
}

export function LineCorrectionSpinner({ plain }: { plain: boolean }) {
  return (
    <span
      role="status"
      aria-label="Sending your correction"
      className={cn(
        "pointer-events-none absolute right-11 flex size-11 items-center justify-center text-fg-muted md:right-9 md:size-9",
        plain ? "top-1" : "top-1.5",
      )}
    >
      <Loader2
        className="size-4 animate-spin motion-reduce:animate-pulse"
        aria-hidden
      />
    </span>
  );
}
