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
      ? theme === "dark"
        ? "border-amber-400/35"
        : "border-amber-400/60"
      : mcIndex === 1
        ? theme === "dark"
          ? "border-sky-400/35"
          : "border-sky-400/60"
        : theme === "dark"
          ? "border-white/15"
          : "border-zinc-200";

  const activeBg =
    mcIndex === 0
      ? theme === "dark"
        ? "bg-amber-400/[0.06]"
        : "bg-amber-50/80"
      : mcIndex === 1
        ? theme === "dark"
          ? "bg-sky-400/[0.06]"
          : "bg-sky-50/80"
        : theme === "dark"
          ? "bg-white/[0.03]"
          : "bg-zinc-50";

  return (
    <section
      aria-label={group.label ?? "Verse group"}
      className={cn(
        "rounded-2xl border border-l-4 px-3 py-3 transition-colors sm:px-4",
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
                  "inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide sm:text-sm",
                  theme === "dark"
                    ? "bg-white/10 text-white/80"
                    : "bg-zinc-100 text-zinc-700",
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
                  "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors",
                  theme === "dark"
                    ? "text-white/65 hover:bg-white/10 hover:text-white/90"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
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
