import { ChevronDown } from "lucide-react";
import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";

import { ReferenceChipList } from "#/components/watch-sidebar/ReferenceChipList";
import { TECHNIQUE_LABELS } from "#/lib/watch-sidebar/techniques";
import { sidebarMcSpeaker, sidebarMutedText } from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import type { ReferenceDisplayContext } from '@battlerapph/data'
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
      ? "border-l-mc-1"
      : mcIndex === 1
        ? "border-l-mc-2"
        : mcIndex === 2
          ? "border-l-mc-3"
          : "border-l-line-strong";

  const activeBg = "bg-surface-2";

  return (
    <section
      aria-label={group.label ?? "Verse group"}
      className={cn(
        "rounded-none border border-line border-l-[3px] px-3 py-3 transition-colors duration-[--dur] ease-out sm:px-4",
        borderColor,
        isActive && activeBg,
      )}
    >
      <div className="mb-3 space-y-3">
        {group.techniques?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {group.techniques.map((technique) => (
              <span
                key={technique}
                className={cn(
                  "inline-flex rounded-none border border-line-strong px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em]",
                  "text-fg-muted",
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
                  "font-display text-lg font-bold uppercase leading-[1.1] tracking-[0.01em] sm:text-xl",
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
                  "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-none border border-line-strong px-2.5 font-display text-sm font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out md:min-h-8",
                  isExpanded
                    ? "border-fg bg-fg text-fg-inverse"
                    : "text-fg-muted hover:border-fg hover:text-fg",
                )}
              >
                {isExpanded ? "Hide" : "Explain"}
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-[--dur] ease-out",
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
              "max-w-[62ch] border-t border-line pt-3 text-[0.9375rem] leading-[1.65] sm:text-base",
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
