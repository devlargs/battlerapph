import { PenLine } from "lucide-react";

import { formatTimestamp } from "@battlerapph/utils";
import { Button } from "#/components/watch-sidebar/ui/button";
import type { Theme } from "#/hooks/watch/use-theme";
import { sidebarIconButton } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { LyricLine } from "#/types/watch/battle";

export function LineCorrectionButton({
  theme,
  line,
  isCorrecting,
  onToggle,
  className,
}: {
  theme: Theme;
  line: LyricLine;
  isCorrecting: boolean;
  onToggle: (line: LyricLine) => void;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      data-line-action=""
      data-active={isCorrecting ? "true" : undefined}
      aria-label={`Suggest correction for line at ${formatTimestamp(line.timestamp)}`}
      aria-expanded={isCorrecting}
      onClick={(event) => {
        event.stopPropagation();
        onToggle(line);
      }}
      className={cn(
        "absolute size-11 rounded-none md:size-9",
        sidebarIconButton(theme),
        isCorrecting && "bg-accent-soft text-accent",
        className,
      )}
    >
      <PenLine className="size-4" aria-hidden />
    </Button>
  );
}

export function PendingReviewBadge() {
  return (
    <span className="mt-1.5 inline-flex items-center rounded-none bg-warn-soft px-2 py-0.5 text-2xs font-semibold uppercase tracking-label text-warn">
      Pending review
    </span>
  );
}
