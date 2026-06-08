import { ArrowLeft, Moon, Sun } from "lucide-react";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { LineAnnotationsPanel } from "#/components/watch-sidebar/LineAnnotationsPanel";
import {
  LineCorrectionPanel,
  type LineCorrectionPayload,
} from "#/components/watch-sidebar/LineCorrectionPanel";
import { LyricLineRow } from "#/components/watch-sidebar/LyricLineRow";
import { useAnnotations } from "#/hooks/watch/use-watch-annotations";
import { LyricsNavigationBar } from "#/components/watch-sidebar/LyricsNavigationBar";
import { PlainLyricsContent } from "#/components/watch-sidebar/PlainLyricsContent";
import { SidebarSettings } from "#/components/watch-sidebar/SidebarSettings";
import { VerseGroupCard } from "#/components/watch-sidebar/VerseGroupCard";
import { Button } from "#/components/watch-sidebar/ui/button";
import { useLyricsSize } from "#/hooks/watch/use-lyrics-size";
import { useLyricsViewMode } from "#/hooks/watch/use-lyrics-view-mode";
import { useRhymeHighlights } from "#/hooks/watch/use-rhyme-highlights";
import { useMcFilter } from "#/hooks/watch/use-mc-filter";
import { useMcFilterAutoSeek } from "#/hooks/use-mc-filter-auto-seek";
import { useTheme } from "#/hooks/watch/use-theme";
import { getActiveLineIndex } from "#/lib/battle-lyrics/lyrics";
import {
  filterContentBlocks,
  getEffectiveActiveIndex,
  isLineVisibleForMcFilter,
  type McFilter,
} from "#/lib/battle-lyrics/mc-filter";
import {
  buildSpeakerMetaMap,
  getSpeakerDisplayName,
} from "#/lib/battle-lyrics/lyrics-structure";
import {
  sidebarIconButton,
  sidebarMcSpeaker,
  sidebarMutedText,
  sidebarThemeClass,
} from "#/lib/watch-sidebar/sidebar-theme";
import { buildRhymeSyllablesByLineId } from "#/lib/battle-lyrics/rhyme-tags";
import {
  buildContentBlocks,
  isNewSpeakerTurn,
  type LineItem,
} from "#/lib/battle-lyrics/verse-groups";
import { cn } from "#/lib/utils";
import type { BattleContext } from "#/types/watch/battle-context";
import type { BattleVideo } from "#/types/watch/battle";

/** UI-only stub until the correction API is wired up. */
async function submitLineCorrectionStub(
  _payload: LineCorrectionPayload,
): Promise<void> {
  await new Promise((resolve) => window.setTimeout(resolve, 600));
}

interface WatchLyricsSidebarProps {
  video: BattleVideo;
  youtubeId: string;
  context: BattleContext;
  onBack: () => void;
  onSeek: (seconds: number) => void;
  getCurrentTime: () => number;
  subscribeToTimeUpdates: (callback: (time: number) => void) => () => void;
}

export function WatchLyricsSidebar({
  video,
  youtubeId,
  context,
  onBack,
  onSeek,
  getCurrentTime,
  subscribeToTimeUpdates,
}: WatchLyricsSidebarProps) {
  const { theme, toggleTheme } = useTheme('light');
  const { fontScale, setFontScale } = useLyricsSize();
  const { viewMode, setViewMode } = useLyricsViewMode();
  const { showRhymeHighlights, setShowRhymeHighlights } = useRhymeHighlights();
  const { mcFilter, setMcFilter } = useMcFilter(video.artists.length);
  const hasRhymeTags = (video.rhymeTags?.length ?? 0) > 0;
  const rhymeSyllablesByLineId = useMemo(
    () => buildRhymeSyllablesByLineId(video.rhymeTags),
    [video.rhymeTags],
  );
  const isPlainView = viewMode === "plain";
  const [currentTime, setCurrentTime] = useState(getCurrentTime);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [correctingLine, setCorrectingLine] = useState<
    (typeof video.lines)[number] | null
  >(null);
  const [pendingLineIds, setPendingLineIds] = useState<Set<number>>(
    () => new Set(),
  );
  const [annotatingLine, setAnnotatingLine] = useState<
    (typeof video.lines)[number] | null
  >(null);

  const { addAnnotation, updateAnnotation, removeAnnotation, countForLine, getForLine } =
    useAnnotations({
      lines: video.lines,
      youtubeId,
    });

  const toggleAnnotation = useCallback((line: (typeof video.lines)[number]) => {
    setCorrectingLine(null);
    setAnnotatingLine((current) => (current?.id === line.id ? null : line));
  }, []);

  const speakerMetaMap = useMemo(() => buildSpeakerMetaMap(video), [video]);
  const contentBlocks = useMemo(
    () => buildContentBlocks(video.lines, video.verseGroups),
    [video.lines, video.verseGroups],
  );
  const filteredContentBlocks = useMemo(
    () => filterContentBlocks(contentBlocks, mcFilter, speakerMetaMap),
    [contentBlocks, mcFilter, speakerMetaMap],
  );
  const mcFilterOptions = useMemo(
    (): { value: McFilter; label: string }[] => [
      { value: "all", label: "All" },
      ...video.artists.map((name, index) => ({
        value: index as McFilter,
        label: name,
      })),
    ],
    [video.artists],
  );
  const activeIndex = getActiveLineIndex(video.lines, currentTime);
  const effectiveActiveIndex = useMemo(
    () =>
      getEffectiveActiveIndex(
        video.lines,
        activeIndex,
        mcFilter,
        speakerMetaMap,
      ),
    [video.lines, activeIndex, mcFilter, speakerMetaMap],
  );
  const lineRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const scrollTimeout = useRef<number | undefined>(undefined);

  useEffect(() => {
    return subscribeToTimeUpdates(setCurrentTime);
  }, [subscribeToTimeUpdates]);

  useEffect(() => {
    if (isPlainView || isUserScrolling || effectiveActiveIndex === null) return;

    const activeLine = video.lines[activeIndex];
    if (
      activeLine &&
      !isLineVisibleForMcFilter(activeLine, mcFilter, speakerMetaMap)
    ) {
      return;
    }

    const activeEl = lineRefs.current.get(effectiveActiveIndex);
    activeEl?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [
    activeIndex,
    effectiveActiveIndex,
    isPlainView,
    isUserScrolling,
    mcFilter,
    speakerMetaMap,
    video.lines,
  ]);

  const handleSeek = useCallback(
    (timestamp: number) => {
      onSeek(timestamp);
      setCurrentTime(timestamp);
    },
    [onSeek],
  );

  useMcFilterAutoSeek({
    lines: video.lines,
    activeIndex,
    mcFilter,
    speakerMetaMap,
    onSeek: handleSeek,
  });

  const navActiveIndex =
    mcFilter === "all" ? activeIndex : (effectiveActiveIndex ?? activeIndex);

  const handleScroll = useCallback(() => {
    setIsUserScrolling(true);
    window.clearTimeout(scrollTimeout.current);
    scrollTimeout.current = window.setTimeout(() => {
      setIsUserScrolling(false);
    }, 2500);
  }, []);

  const handleCorrectionSubmit = useCallback(
    async (payload: LineCorrectionPayload) => {
      await submitLineCorrectionStub(payload);
      setPendingLineIds((prev) => new Set(prev).add(payload.lineId));
    },
    [],
  );

  const renderLineItem = useCallback(
    ({ line, index }: LineItem, inVerseGroup = false) => {
      if (!isLineVisibleForMcFilter(line, mcFilter, speakerMetaMap)) {
        return null;
      }

      const mcIndex = speakerMetaMap.get(line.speaker)?.mcIndex ?? null;
      const speakerLabel = getSpeakerDisplayName(line.speaker, speakerMetaMap);
      const showSpeaker =
        !inVerseGroup &&
        speakerLabel &&
        isNewSpeakerTurn(video.lines, index);
      const isCorrecting = correctingLine?.id === line.id;
      const isAnnotating = annotatingLine?.id === line.id;
      const isPendingReview = pendingLineIds.has(line.id);

      return (
        <div
          key={line.id}
          className={cn(
            "battlerap-line-row flex flex-col gap-2 rounded-2xl transition-shadow",
            inVerseGroup && "gap-0",
          )}
        >
          {showSpeaker ? (
            <p
              className={cn(
                "pt-6 text-sm font-semibold tracking-[0.16em] uppercase transition-opacity duration-300",
                sidebarMcSpeaker(theme, mcIndex, index === effectiveActiveIndex),
              )}
            >
              {speakerLabel}
            </p>
          ) : null}

          <LyricLineRow
            theme={theme}
            line={line}
            index={index}
            activeIndex={effectiveActiveIndex}
            fontScale={fontScale}
            mcIndex={mcIndex}
            isPendingReview={isPendingReview}
            isCorrecting={isCorrecting}
            isAnnotating={isAnnotating}
            annotationCount={countForLine(line.id)}
            rhymeSyllables={rhymeSyllablesByLineId.get(line.id)}
            showRhymeHighlights={showRhymeHighlights}
            lineRef={(el) => {
              if (el) lineRefs.current.set(index, el);
              else lineRefs.current.delete(index);
            }}
            onSeek={handleSeek}
            onToggleCorrection={(target) => {
              setAnnotatingLine(null);
              setCorrectingLine((current) =>
                current?.id === target.id ? null : target,
              );
            }}
            onToggleAnnotation={toggleAnnotation}
          />
        </div>
      );
    },
    [
      annotatingLine?.id,
      correctingLine?.id,
      countForLine,
      effectiveActiveIndex,
      fontScale,
      handleSeek,
      mcFilter,
      pendingLineIds,
      speakerMetaMap,
      theme,
      toggleAnnotation,
      rhymeSyllablesByLineId,
      showRhymeHighlights,
    ],
  );

  return (
    <aside
      id="battlerap-lyrics-sidebar"
      data-battlerap-lyrics-root
      data-theme={theme}
      data-layout="docked"
      className={sidebarThemeClass(
        theme,
        cn(
          "battlerap-sidebar battlerap-sidebar-compact battlerap-sidebar-docked-panel relative flex h-full min-h-0 w-full min-w-[380px] flex-col overflow-hidden border-l backdrop-blur-2xl",
          theme === "dark" ? "border-white/10" : "border-zinc-200",
        ),
      )}
    >
      <header
        className={cn(
          "battlerap-sidebar-x-padding relative flex shrink-0 items-start justify-between gap-2 overflow-visible border-b py-3",
          theme === "dark" ? "border-white/10" : "border-zinc-200",
        )}
      >
        <div className="min-w-0 space-y-0.5">
          <p
            className={cn(
              "text-[10px] font-semibold tracking-[0.14em] uppercase",
              sidebarMutedText(theme),
            )}
          >
            Battle Rap Lyrics
          </p>
          <h1 className="truncate text-base font-bold leading-snug">
            {video.title}
          </h1>
          <p className={cn("truncate text-xs", sidebarMutedText(theme))}>
            {video.artists.join(" vs ")}
          </p>
          {context.eventName || context.leagueName ? (
            <p className={cn("truncate text-[10px]", sidebarMutedText(theme))}>
              {[context.leagueName, context.eventName]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <SidebarSettings
            theme={theme}
            fontScale={fontScale}
            onFontScaleChange={setFontScale}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            mcFilter={mcFilter}
            mcFilterOptions={mcFilterOptions}
            onMcFilterChange={setMcFilter}
            showRhymeHighlights={showRhymeHighlights}
            onShowRhymeHighlightsChange={setShowRhymeHighlights}
            hasRhymeTags={hasRhymeTags}
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            onClick={toggleTheme}
            className={cn("size-8", sidebarIconButton(theme))}
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to battle page"
            onClick={onBack}
            className={cn("size-8", sidebarIconButton(theme))}
          >
            <ArrowLeft className="size-4" />
          </Button>
        </div>
      </header>

      <LyricsNavigationBar
        theme={theme}
        video={video}
        activeIndex={navActiveIndex}
        mcFilter={mcFilter}
        onSeek={handleSeek}
      />

      <div
        className="battlerap-sidebar-scroll min-h-0 flex-1 overflow-y-auto"
        onScrollCapture={isPlainView ? undefined : handleScroll}
      >
        {isPlainView ? (
          <PlainLyricsContent
            theme={theme}
            video={video}
            fontScale={fontScale}
            speakerMetaMap={speakerMetaMap}
            mcFilter={mcFilter}
            countForLine={countForLine}
            annotatingLineId={annotatingLine?.id ?? null}
            onSeek={handleSeek}
            onToggleAnnotation={toggleAnnotation}
            showRhymeHighlights={showRhymeHighlights}
          />
        ) : (
          <div className="battlerap-sidebar-x-padding battlerap-lyrics-content flex flex-col gap-3 py-12">
            {filteredContentBlocks.length === 0 ? (
              <p
                className={cn(
                  "px-6 py-8 text-center text-sm",
                  sidebarMutedText(theme),
                )}
              >
                No lines for this MC. Choose All in settings to see the full
                battle.
              </p>
            ) : null}
            {filteredContentBlocks.map((block) => {
              if (block.kind === "ungrouped") {
                return block.items.map((item) => renderLineItem(item));
              }

              const firstItem = block.items[0];
              const firstLine = firstItem?.line;
              const mcIndex = firstLine
                ? (speakerMetaMap.get(firstLine.speaker)?.mcIndex ?? null)
                : null;
              const isActive = block.items.some(
                ({ index }) => index === activeIndex,
              );
              const speakerLabel = firstLine
                ? getSpeakerDisplayName(firstLine.speaker, speakerMetaMap)
                : "";
              const showSpeakerBeforeGroup =
                Boolean(firstItem) &&
                Boolean(speakerLabel) &&
                isNewSpeakerTurn(video.lines, firstItem.index);

              return (
                <Fragment key={block.group.id}>
                  {showSpeakerBeforeGroup ? (
                    <p
                      className={cn(
                        "pt-6 text-sm font-semibold tracking-[0.16em] uppercase transition-opacity duration-300",
                        sidebarMcSpeaker(
                          theme,
                          mcIndex,
                          firstItem.index === effectiveActiveIndex,
                        ),
                      )}
                    >
                      {speakerLabel}
                    </p>
                  ) : null}
                  <VerseGroupCard
                    theme={theme}
                    group={block.group}
                    mcIndex={mcIndex}
                    isActive={isActive}
                  >
                    {block.items.map((item) => renderLineItem(item, true))}
                  </VerseGroupCard>
                </Fragment>
              );
            })}
          </div>
        )}
      </div>

      {correctingLine ? (
        <LineCorrectionPanel
          theme={theme}
          youtubeId={youtubeId}
          line={correctingLine}
          onClose={() => setCorrectingLine(null)}
          onSubmit={handleCorrectionSubmit}
        />
      ) : null}

      {annotatingLine ? (
        <LineAnnotationsPanel
          theme={theme}
          line={annotatingLine}
          lineAnnotations={getForLine(annotatingLine.id)}
          onClose={() => setAnnotatingLine(null)}
          onAdd={(input) => addAnnotation(annotatingLine.text, input)}
          onUpdate={(input) => updateAnnotation(annotatingLine.text, input)}
          onDelete={removeAnnotation}
        />
      ) : null}

      <footer
        className={cn(
          "battlerap-sidebar-x-padding border-t py-5 text-sm",
          theme === "dark" ? "border-white/10" : "border-zinc-200",
          sidebarMutedText(theme),
        )}
      >
        {isPlainView
          ? "Tap a line to jump · highlighter to annotate"
          : "Tap a line to jump · highlighter to annotate · pen for corrections"}
      </footer>
    </aside>
  );
}
