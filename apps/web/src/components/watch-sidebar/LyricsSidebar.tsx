import { ArrowLeft, Moon, Sun } from "lucide-react";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import { LineActionPortal } from "#/components/LineActionPortal";
import { JumpToVerseButton } from "#/components/watch-sidebar/JumpToVerseButton";
import { LineActions } from "#/components/watch-sidebar/LineActions";
import { LineAnnotationsPanel } from "#/components/watch-sidebar/LineAnnotationsPanel";
import { LineCorrectionEditor } from "#/components/line-correction/LineCorrectionEditor";
import { useLineCorrections } from "#/hooks/use-line-corrections";
import { LyricLineRow } from "#/components/watch-sidebar/LyricLineRow";
import { useAnnotations } from "#/hooks/watch/use-watch-annotations";
import {
  buildContentBlocks,
  buildRhymeSyllablesByLineId,
  buildSpeakerMetaMap,
  canManageAnnotation,
  filterContentBlocks,
  getActiveLineIndex,
  getEffectiveActiveIndex,
  getHighlightReferencesForLine,
  getLineScopedReferencesForLine,
  getReferencesForVerseGroup,
  getSpeakerDisplayName,
  isLineVisibleForMcFilter,
  isNewSpeakerTurn,
  shouldSkipLineForMcFilter,
  type LineItem,
  type McFilter,
  type ReferenceDisplayContext,
  type VerseGroupTarget,
  type VoiceOutcome,
} from '@battlerapph/data'
import { useAuthStore } from "#/store/useAuthStore";
import { LyricsNavigationBar } from "#/components/watch-sidebar/LyricsNavigationBar";
import { PlainLyricsContent } from "#/components/watch-sidebar/PlainLyricsContent";
import { SidebarSettings } from "#/components/watch-sidebar/SidebarSettings";
import { VerseGroupCard } from "#/components/watch-sidebar/VerseGroupCard";
import { VerseGroupLinkProvider } from "#/components/watch-sidebar/verse-group-link";
import { Button } from "#/components/watch-sidebar/ui/button";
import { useLinePosition } from "#/hooks/watch/use-line-position";
import { useLyricsSize } from "#/hooks/watch/use-lyrics-size";
import { useMediaQuery } from "#/hooks/use-media-query";
import { useLyricsViewMode } from "#/hooks/watch/use-lyrics-view-mode";
import { useRhymeHighlights } from "#/hooks/watch/use-rhyme-highlights";
import { useMcFilter } from "#/hooks/watch/use-mc-filter";
import { useMcFilterAutoSeek } from "#/hooks/use-mc-filter-auto-seek";
import { useTheme } from "#/hooks/watch/use-theme";
import {
  sidebarIconButton,
  sidebarMcSpeaker,
  sidebarMutedText,
  sidebarThemeClass,
} from "#/lib/watch-sidebar/sidebar-theme";
import { cn } from "#/lib/utils";
import { spokenLineAt } from "#/lib/rhyme-marker";
import { findLineAfterBreak } from "#/lib/verse-break";
import type { BattleContext } from "#/types/watch/battle-context";
import type { BattleVideo } from "#/types/watch/battle";

const MOBILE_WATCH_MEDIA = "(max-width: 767px)";
const MOBILE_LYRICS_SCALE = 0.72;

interface WatchLyricsSidebarProps {
  video: BattleVideo;
  voiceOutcomes: readonly (VoiceOutcome | null)[];
  context: BattleContext;
  videoSlot: ReactNode;
  onBack: () => void;
  onSeek: (seconds: number) => void;
  onOpenBattle: (battleKey: string, seconds?: number) => void;
  getCurrentTime: () => number;
  subscribeToTimeUpdates: (callback: (time: number) => void) => () => void;
  isVideoPlaying: boolean;
  initialTimestamp?: number;
}

export function WatchLyricsSidebar({
  video,
  voiceOutcomes,
  context,
  videoSlot,
  onBack,
  onSeek,
  onOpenBattle,
  getCurrentTime,
  subscribeToTimeUpdates,
  isVideoPlaying,
  initialTimestamp,
}: WatchLyricsSidebarProps) {
  const { theme, toggleTheme } = useTheme('light');
  const { fontScale, setFontScale } = useLyricsSize();
  const isMobileWatch = useMediaQuery(MOBILE_WATCH_MEDIA);
  const lyricsFontScale = isMobileWatch
    ? Math.round(fontScale * MOBILE_LYRICS_SCALE)
    : fontScale;
  const { viewMode, setViewMode } = useLyricsViewMode();
  const { showRhymeHighlights, setShowRhymeHighlights } = useRhymeHighlights();
  const { mcFilter, setMcFilter } = useMcFilter(video.artists.length);
  const hasRhymeTags = (video.rhymeTags?.length ?? 0) > 0;
  const rhymeSyllablesByLineId = useMemo(
    () => buildRhymeSyllablesByLineId(video.rhymeTags),
    [video.rhymeTags],
  );
  const referenceContext = useMemo(
    (): ReferenceDisplayContext => ({
      lines: video.lines,
      verseGroups: video.verseGroups,
      currentBattleId: context.battleId,
      battleSlug: context.slug,
      emceeAliasesById: context.emceeAliasesById,
      emceeSlugsById: context.emceeSlugsById,
      leagueName: context.leagueName,
      leagueId: context.leagueId,
      leagueSlug: context.leagueSlug,
      eventName: context.eventName,
      eventId: context.eventId,
      eventSlug: context.eventSlug,
    }),
    [
      video.lines,
      video.verseGroups,
      context.battleId,
      context.slug,
      context.emceeAliasesById,
      context.emceeSlugsById,
      context.leagueName,
      context.leagueId,
      context.leagueSlug,
      context.eventName,
      context.eventId,
      context.eventSlug,
    ],
  );
  const battleReferences = video.references ?? [];
  const isPlainView = viewMode === "plain";
  const [currentTime, setCurrentTime] = useState(getCurrentTime);
  const [jump, setJump] = useState<{ lineIndex: number } | null>(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const userId = useAuthStore((state) => state.userId);
  const user = useAuthStore((state) => state.user);
  const [annotatingLine, setAnnotatingLine] = useState<
    (typeof video.lines)[number] | null
  >(null);

  const { addAnnotation, updateAnnotation, removeAnnotation, countForLine, getForLine } =
    useAnnotations({
      lines: video.lines,
      battleId: context.battleId,
    });

  const [correctingLine, setCorrectingLine] = useState<
    (typeof video.lines)[number] | null
  >(null);
  const corrections = useLineCorrections(context.battleId, video.lines);
  const { correctionOf } = corrections;
  const isCorrecting = correctingLine !== null;

  const toggleAnnotation = useCallback((line: (typeof video.lines)[number]) => {
    setCorrectingLine(null);
    setAnnotatingLine((current) => (current?.id === line.id ? null : line));
  }, []);

  const startCorrection = useCallback((line: (typeof video.lines)[number]) => {
    setAnnotatingLine(null);
    setCorrectingLine(line);
  }, []);

  const editorFor = (line: (typeof video.lines)[number]) =>
    correctingLine?.id === line.id ? (
      <LineCorrectionEditor
        line={line}
        corrections={corrections}
        onClose={() => {
          flushSync(() => setCorrectingLine(null));
          focusLine(line.id);
        }}
      />
    ) : null;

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
  const lineRefs = useRef<Map<number, HTMLElement>>(new Map());
  const lyricsScrollRef = useRef<HTMLDivElement>(null);
  const linesById = useMemo(
    () => new Map(video.lines.map((line) => [String(line.id), line])),
    [video.lines],
  );
  const openLineId = annotatingLine ? String(annotatingLine.id) : null;
  const currentLine =
    !isPlainView && effectiveActiveIndex !== null
      ? video.lines[effectiveActiveIndex]
      : undefined;
  const currentLineId = currentLine ? String(currentLine.id) : null;
  const scrollTimeout = useRef<number | undefined>(undefined);

  useEffect(() => {
    return subscribeToTimeUpdates(setCurrentTime);
  }, [subscribeToTimeUpdates]);

  useEffect(() => {
    if (
      isPlainView ||
      !isVideoPlaying ||
      isUserScrolling ||
      isCorrecting ||
      activeIndex === null ||
      effectiveActiveIndex === null
    ) {
      return;
    }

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
    isVideoPlaying,
    isUserScrolling,
    isCorrecting,
    mcFilter,
    speakerMetaMap,
    video.lines,
  ]);

  const hasLandedOnStartLine = useRef(!(initialTimestamp && initialTimestamp > 0));

  useEffect(() => {
    if (hasLandedOnStartLine.current || isPlainView) return;
    if (activeIndex === null) {
      hasLandedOnStartLine.current = true;
      return;
    }
    if (effectiveActiveIndex === null) return;

    const startEl = lineRefs.current.get(effectiveActiveIndex);
    if (!startEl) return;

    hasLandedOnStartLine.current = true;
    startEl.scrollIntoView({ behavior: "auto", block: "center" });
  }, [activeIndex, effectiveActiveIndex, isPlainView, filteredContentBlocks]);

  const handleSeek = useCallback(
    (timestamp: number) => {
      onSeek(timestamp);
      setCurrentTime(timestamp);
    },
    [onSeek],
  );

  const handleJumpToLine = useCallback(
    (lineIndex: number) => {
      const line = video.lines[lineIndex];
      if (!line) return;
      handleSeek(line.timestamp);
      setJump({ lineIndex });
    },
    [handleSeek, video.lines],
  );

  const handleOpenVerseGroup = useCallback(
    ({ groupId, battleKey, isSameBattle, timestamp }: VerseGroupTarget) => {
      if (!isSameBattle) {
        setMcFilter("all");
        onOpenBattle(battleKey, timestamp);
        return;
      }
      const group = video.verseGroups.find(({ id }) => id === groupId);
      const lineIndex = video.lines.findIndex(({ id }) => id === group?.startLineId);
      const line = video.lines[lineIndex];
      if (!line) return;
      if (!isLineVisibleForMcFilter(line, mcFilter, speakerMetaMap)) setMcFilter("all");
      handleJumpToLine(lineIndex);
    },
    [
      handleJumpToLine,
      mcFilter,
      onOpenBattle,
      setMcFilter,
      speakerMetaMap,
      video.lines,
      video.verseGroups,
    ],
  );

  useEffect(() => {
    if (!jump) return;

    const rowsByLineId = new Map(
      [
        ...(lyricsScrollRef.current?.querySelectorAll<HTMLElement>("[data-line-id]") ?? []),
      ].map((row) => [row.dataset.lineId, row]),
    );
    const target = video.lines
      .slice(jump.lineIndex)
      .find((line) => rowsByLineId.has(String(line.id)));
    if (!target) return;

    rowsByLineId
      .get(String(target.id))
      ?.scrollIntoView({ behavior: "instant", block: "center" });
  }, [jump, video.lines]);

  const spokenLine =
    effectiveActiveIndex === null ? undefined : video.lines[effectiveActiveIndex];
  const spokenLinePosition = useLinePosition({
    scrollRef: lyricsScrollRef,
    lineId: isVideoPlaying && spokenLine ? String(spokenLine.id) : null,
    layoutKey: `${viewMode}:${mcFilter}:${correctingLine?.id ?? ""}`,
  });
  const firstVerseIndex = useMemo(
    () =>
      video.lines.findIndex(
        (line) => !shouldSkipLineForMcFilter(line, mcFilter, speakerMetaMap),
      ),
    [video.lines, mcFilter, speakerMetaMap],
  );
  const lineAfterBreakIndex = findLineAfterBreak({
    lines: video.lines,
    activeIndex,
    currentTime,
    mcFilter,
    speakerMetaMap,
  });
  const skipToIndex = activeIndex === null ? firstVerseIndex : lineAfterBreakIndex;
  const skipToLine = skipToIndex === null ? undefined : video.lines[skipToIndex];

  const focusLine = (lineId: LineItem["line"]["id"]) => {
    lyricsScrollRef.current
      ?.querySelector<HTMLElement>(`[data-line-id="${lineId}"] [data-line-seek]`)
      ?.focus({ preventScroll: true });
  };

  const renderJumpToVerse = () => {
    if (!isVideoPlaying) return null;

    if (spokenLine && effectiveActiveIndex !== null && spokenLinePosition !== "visible") {
      return (
        <JumpToVerseButton
          seconds={spokenLine.timestamp}
          direction={spokenLinePosition}
          onJump={(byKeyboard) => {
            if (byKeyboard) focusLine(spokenLine.id);
            setJump({ lineIndex: effectiveActiveIndex });
          }}
        />
      );
    }

    if (!skipToLine || skipToIndex === null) return null;

    return (
      <JumpToVerseButton
        seconds={skipToLine.timestamp}
        direction="ahead"
        onJump={(byKeyboard) => {
          if (byKeyboard) focusLine(skipToLine.id);
          handleJumpToLine(skipToIndex);
        }}
      />
    );
  };

  useMcFilterAutoSeek({
    lines: video.lines,
    activeIndex: activeIndex ?? 0,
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

  const outcomeOf = (speaker: string) => {
    const mcIndex = speakerMetaMap.get(speaker)?.mcIndex;
    return mcIndex === undefined ? null : (voiceOutcomes[mcIndex] ?? null);
  };

  const renderLineItem = ({ line, index }: LineItem, inVerseGroup = false) => {
    if (!isLineVisibleForMcFilter(line, mcFilter, speakerMetaMap)) {
      return null;
    }

    const outcome = outcomeOf(line.speaker);
    const speakerLabel = getSpeakerDisplayName(line.speaker, speakerMetaMap);
    const showSpeaker =
      !inVerseGroup &&
      speakerLabel &&
      isNewSpeakerTurn(video.lines, index);
    const isAnnotating = annotatingLine?.id === line.id;

    return (
      <div
        key={line.id}
        className="wrow"
        data-grouped={inVerseGroup ? "" : undefined}
      >
        {showSpeaker ? (
          <p
            className={cn(
              "flex items-center gap-2 pt-6 font-display text-lg font-bold uppercase leading-none tracking-[0.04em] transition-colors duration-[--dur] ease-out",
              sidebarMcSpeaker(theme, outcome, index === effectiveActiveIndex),
            )}
          >
            <span aria-hidden className="h-4 w-[3px] shrink-0 bg-current" />
            {speakerLabel}
          </p>
        ) : null}

        <LyricLineRow
          theme={theme}
          line={line}
          index={index}
          activeIndex={effectiveActiveIndex}
          outcome={outcome}
          isAnnotating={isAnnotating}
          editor={editorFor(line)}
          correction={correctionOf(line.id)}
          annotationCount={countForLine(line.id)}
          rhymeSyllables={rhymeSyllablesByLineId.get(line.id)}
          showRhymeHighlights={showRhymeHighlights}
          spoken={
            index === effectiveActiveIndex
              ? spokenLineAt({
                  lines: video.lines,
                  index,
                  currentTime,
                  isPlaying: isVideoPlaying,
                })
              : undefined
          }
          lineReferences={getLineScopedReferencesForLine(battleReferences, line.id)}
          highlightReferences={getHighlightReferencesForLine(battleReferences, line.id)}
          referenceContext={referenceContext}
          lineRef={(el) => {
            if (el) lineRefs.current.set(index, el);
            else lineRefs.current.delete(index);
          }}
          onSeek={handleSeek}
          onToggleAnnotation={toggleAnnotation}
        />
      </div>
    );
  };

  const navBarProps = {
    theme,
    video,
    voiceOutcomes,
    activeIndex: navActiveIndex,
    mcFilter,
    onJumpToLine: handleJumpToLine,
  };

  const lyricsScroll = (
    <div
      ref={lyricsScrollRef}
      className="battlerap-sidebar-scroll min-h-0 flex-1 overflow-y-auto"
      onScrollCapture={isPlainView ? undefined : handleScroll}
    >
      {isPlainView ? (
        <PlainLyricsContent
          theme={theme}
          video={video}
          context={context}
          fontScale={fontScale}
          speakerMetaMap={speakerMetaMap}
          voiceOutcomes={voiceOutcomes}
          mcFilter={mcFilter}
          countForLine={countForLine}
          correctionOf={correctionOf}
          editorFor={editorFor}
          onSeek={handleSeek}
          onToggleAnnotation={toggleAnnotation}
          showRhymeHighlights={showRhymeHighlights}
        />
      ) : (
        <div
          lang="fil"
          style={{ "--ws": lyricsFontScale / 100 } as CSSProperties}
          className="battlerap-sidebar-x-padding battlerap-lyrics-content flex flex-col gap-2 py-10"
        >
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
            const outcome = firstLine ? outcomeOf(firstLine.speaker) : null;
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
                      "flex items-center gap-2 pt-6 font-display text-lg font-bold uppercase leading-none tracking-[0.04em] transition-colors duration-[--dur] ease-out",
                      sidebarMcSpeaker(
                        theme,
                        outcome,
                        firstItem.index === effectiveActiveIndex,
                      ),
                    )}
                  >
                    <span aria-hidden className="h-4 w-[3px] shrink-0 bg-current" />
                    {speakerLabel}
                  </p>
                ) : null}
                <VerseGroupCard
                  theme={theme}
                  group={block.group}
                  outcome={outcome}
                  isActive={isActive}
                  groupReferences={getReferencesForVerseGroup(
                    battleReferences,
                    block.group.id,
                  )}
                  referenceContext={referenceContext}
                >
                  {block.items.map((item) => renderLineItem(item, true))}
                </VerseGroupCard>
              </Fragment>
            );
          })}
        </div>
      )}
      <LineActionPortal
        containerRef={lyricsScrollRef}
        lineSelector="[data-line-id]"
        keyAttr="data-line-id"
        open={openLineId}
        current={currentLineId}
        layoutKey={`${viewMode}:${mcFilter}`}
      >
        {(key) => {
          const line = linesById.get(key);
          if (!line || correctingLine?.id === line.id) return null;
          return (
            <LineActions
              theme={theme}
              line={line}
              isAnnotating={annotatingLine?.id === line.id}
              isCorrectionPending={correctionOf(line.id)?.status === "pending"}
              plain={isPlainView}
              onToggleAnnotation={toggleAnnotation}
              onCorrect={startCorrection}
            />
          );
        }}
      </LineActionPortal>
    </div>
  );

  return (
    <VerseGroupLinkProvider value={handleOpenVerseGroup}>
      <header
        className={sidebarThemeClass(
          theme,
          cn(
            "battlerap-watch-header battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact relative flex shrink-0 items-center gap-2 overflow-visible border-b border-t-[3px] border-t-fg py-2 battlerap-sidebar-x-padding md:border-l md:py-2.5",
            "border-line",
          ),
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to battle page"
          onClick={onBack}
          className={cn("-ml-2 size-11 shrink-0 md:size-9", sidebarIconButton(theme))}
        >
          <ArrowLeft className="size-4" />
        </Button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl font-bold uppercase leading-[1.05] tracking-[0.01em] md:text-2xl">
            {video.title}
          </h1>
          {context.eventName || context.leagueName ? (
            <p
              className={cn(
                "mt-0.5 truncate font-mono text-[11px] uppercase tracking-[0.06em]",
                sidebarMutedText(theme),
              )}
            >
              {[context.leagueName, context.eventName]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : (
            <p className={cn("mt-0.5 truncate text-xs", sidebarMutedText(theme))}>
              {video.artists.join(" vs ")}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <SidebarSettings
            theme={theme}
            fontScale={lyricsFontScale}
            onFontScaleChange={setFontScale}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            mcFilter={mcFilter}
            mcFilterOptions={mcFilterOptions}
            onMcFilterChange={(filter) => {
              setCorrectingLine(null);
              setMcFilter(filter);
            }}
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
            className={cn("size-11 md:size-9", sidebarIconButton(theme))}
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>
      </header>

      {videoSlot}

      <div className="battlerap-watch-nav battlerap-watch-nav--desktop battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact hidden md:block md:border-l">
        <LyricsNavigationBar {...navBarProps} placement="top" />
      </div>

      <aside
        id="battlerap-lyrics-sidebar"
        data-battlerap-lyrics-root
        data-theme={theme}
        data-layout="docked"
        className={sidebarThemeClass(
          theme,
          cn(
            "battlerap-watch-lyrics battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact battlerap-sidebar-docked-panel relative flex min-h-0 flex-col overflow-hidden md:border-l",
            "border-line",
          ),
        )}
      >
        {lyricsScroll}
        {renderJumpToVerse()}
      </aside>

      <div className="battlerap-watch-nav battlerap-watch-nav--mobile battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact md:hidden">
        <LyricsNavigationBar {...navBarProps} placement="bottom" />
      </div>

      {annotatingLine ? (
        <LineAnnotationsPanel
          theme={theme}
          line={annotatingLine}
          lineAnnotations={getForLine(annotatingLine.id)}
          onClose={() => setAnnotatingLine(null)}
          onAdd={(input) => addAnnotation(annotatingLine.text, input)}
          onUpdate={(input) => updateAnnotation(annotatingLine.text, input)}
          onDelete={removeAnnotation}
          canManage={(annotation) =>
            canManageAnnotation(annotation, { userId, role: user?.role })
          }
        />
      ) : null}

      <footer
        className={sidebarThemeClass(
          theme,
          cn(
            "battlerap-watch-footer battlerap-watch-panel battlerap-sidebar battlerap-sidebar-compact battlerap-sidebar-x-padding hidden border-t py-3 font-mono text-[11px] uppercase tracking-[0.06em] md:block md:border-l",
            "border-line",
            sidebarMutedText(theme),
          ),
        )}
      >
        Tap a line to jump · highlighter to annotate
      </footer>
    </VerseGroupLinkProvider>
  );
}
