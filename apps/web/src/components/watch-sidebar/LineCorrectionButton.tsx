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
  isPending,
  onCorrect,
  className,
}: {
  theme: Theme;
  line: LyricLine;
  isPending: boolean;
  onCorrect: (line: LyricLine) => void;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      data-line-action=""
      aria-label={`${isPending ? "Edit your" : "Suggest"} correction for line at ${formatTimestamp(line.timestamp)}`}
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
