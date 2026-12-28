import { Highlighter } from "lucide-react";

import { LineCorrectionButton } from "#/components/watch-sidebar/LineCorrectionButton";
import { Button } from "#/components/watch-sidebar/ui/button";
import type { Theme } from "#/hooks/watch/use-theme";
import { sidebarIconButton } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { LyricLine } from "#/types/watch/battle";
import { formatTimestamp } from "@battlerapph/utils";

interface LineActionsProps {
  theme: Theme;
  line: LyricLine;
  isAnnotating: boolean;
  isCorrectionPending: boolean;
  plain: boolean;
  onToggleAnnotation: (line: LyricLine) => void;
  onCorrect: (line: LyricLine) => void;
}

export function LineActions({
  theme,
  line,
  isAnnotating,
  isCorrectionPending,
  plain,
  onToggleAnnotation,
  onCorrect,
}: LineActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        data-line-action=""
        data-active={isAnnotating ? "true" : undefined}
        aria-label={`Annotate line at ${formatTimestamp(line.timestamp)}`}
        aria-expanded={isAnnotating}
        onClick={(event) => {
          event.stopPropagation();
          onToggleAnnotation(line);
        }}
        className={cn(
          "absolute right-0 size-11 rounded-none md:size-9",
          plain ? "top-1" : "top-1.5",
          sidebarIconButton(theme),
          isAnnotating && "bg-mc-1/15 text-mc-1",
        )}
      >
        <Highlighter className={plain ? "size-3.5" : "size-4"} />
      </Button>

      <LineCorrectionButton
        theme={theme}
        line={line}
        isPending={isCorrectionPending}
        onCorrect={onCorrect}
        className={cn("right-11 md:right-9", plain ? "top-1" : "top-1.5")}
      />
    </>
  );
}
