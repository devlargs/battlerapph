import { ChevronDown } from "lucide-react";
import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";

import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { TECHNIQUE_LABELS } from "#/lib/watch-sidebar/techniques";
import { sidebarMcSpeaker, sidebarMutedText } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { ReferenceDisplayContext } from "#/lib/battle-lyrics/references";
import type { Theme } from "#/hooks/watch/use-theme";
import type { VerseGroup, VerseReference } from "#/types/watch/battle";

interface VerseGroupCardProps {
  theme: Theme;
  group: VerseGroup;
  mcIndex: number | null;
  isActive: boolean;
  groupReferences?: VerseReference[];
  referenceContext?: ReferenceDisplayContext;
  children: ReactNode;
}

export function VerseGroupCard({
  theme,
  group,
  mcIndex,
  isActive,
  groupReferences = [],
  referenceContext,
  children,
}: VerseGroupCardProps) {
  const explanationId = useId();
  const [isExpanded, setIsExpanded] = useState(isActive);
  const hasExplanation = Boolean(group.explanation?.trim());

  useEffect(() => {
    if (isActive) setIsExpanded(true);
  }, [isActive]);

  const borderColor =
    mcIndex === 0
      ? "border-mc-1/50"
      : mcIndex === 1
        ? "border-mc-2/50"
        : "border-line-strong";

  const activeBg =
    mcIndex === 0
      ? "bg-mc-1/[0.07]"
      : mcIndex === 1
        ? "bg-mc-2/[0.07]"
        : "bg-surface-2";

  return (
    <section
      aria-label={group.label ?? "Verse group"}
      className={cn(
        "rounded-none border border-l-4 px-3 py-3 transition-colors sm:px-4",
        borderColor,
        isActive && activeBg,
      )}
    >
      <div className="mb-3 space-y-3">
        {group.techniques.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {group.techniques.map((technique) => (
              <span
                key={technique}
                className={cn(
                  "inline-flex rounded-none px-3 py-1 text-2xs font-semibold uppercase tracking-label sm:text-xs",
                  "bg-surface-3 text-fg-muted",
                )}
              >
                {TECHNIQUE_LABELS[technique]}
              </span>
            ))}
          </div>
        ) : null}

        {(group.label || hasExplanation) ? (
          <div className="flex items-start justify-between gap-3">
            {group.label ? (
              <p
                className={cn(
                  "text-base font-semibold leading-snug sm:text-lg",
                  sidebarMcSpeaker(theme, mcIndex, isActive),
                )}
              >
                {group.label}
              </p>
            ) : (
              <span className="sr-only">Verse group</span>
            )}

            {hasExplanation ? (
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={explanationId}
                onClick={() => setIsExpanded((current) => !current)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-none px-2.5 py-1.5 text-sm font-medium transition-colors",
                  "text-fg-muted hover:bg-surface-2 hover:text-fg",
                )}
              >
                {isExpanded ? "Hide" : "Explain"}
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform",
                    isExpanded && "rotate-180",
                  )}
                />
              </button>
            ) : null}
          </div>
        ) : null}

        {hasExplanation && isExpanded ? (
          <p
            id={explanationId}
            className={cn(
              "text-base leading-relaxed sm:text-[1.05rem]",
              sidebarMutedText(theme),
            )}
          >
            {group.explanation}
          </p>
        ) : null}

        {referenceContext && groupReferences.length > 0 ? (
          <ReferenceChipList
            theme={theme}
            references={groupReferences}
            context={referenceContext}
            variant="verse-group"
          />
        ) : null}
      </div>

      <div className="space-y-0">{children}</div>
    </section>
  );
}
