import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Pressable, ScrollView, Text, View, type HostInstance, type ScrollViewInstance } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  buildContentBlocks,
  buildRhymeSyllablesByLineId,
  buildSpeakerMetaMap,
  filterContentBlocks,
  getAnnotationsForLine,
  getEffectiveActiveIndex,
  getHighlightReferencesForLine,
  getLineScopedReferencesForLine,
  getReferencesForVerseGroup,
  getSpeakerDisplayName,
  isLineVisibleForMcFilter,
  isNewSpeakerTurn,
  type BattleLyricsVideo,
  type LineAnnotation,
  type LineItem,
  type LyricLine,
  type ReferenceDisplayContext,
} from '@battlerapph/data';
import { formatTimestamp } from '@battlerapph/utils';
import type { BattlePlayer } from '#/hooks/use-battle-player';
import { useMcFilterAutoSeek } from '#/hooks/use-mc-filter-auto-seek';
import { useScrollPause } from '#/hooks/use-scroll-pause';
import { activeLineAt } from '#/lib/battle-lyrics';
import { plainFontSize, type LyricsSettings } from '#/lib/lyrics-settings';
import { useTheme } from '#/theme/theme';
import { AnnotationsSheet } from './AnnotationsSheet';
import { LyricLineRow } from './LyricLineRow';
import { LyricsSettingsSheet } from './LyricsSettingsSheet';
import { RhymeText } from './RhymeText';
import { VerseGroupCard } from './VerseGroupCard';

type Props = {
  video: BattleLyricsVideo;
  context: ReferenceDisplayContext;
  player: Pick<BattlePlayer, 'timeStore' | 'isPlaying' | 'seekTo'>;
  settings: LyricsSettings;
  onSettingChange: <K extends keyof LyricsSettings>(key: K, value: LyricsSettings[K]) => void;
  annotations: LineAnnotation[];
  viewportHeight: number;
  revealOnMount: boolean;
};

export function LyricsPane({
  video,
  context,
  player,
  settings,
  onSettingChange,
  annotations,
  viewportHeight,
  revealOnMount,
}: Props) {
  const { colors } = useTheme();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [annotatingLine, setAnnotatingLine] = useState<LyricLine | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const contentRef = useRef<HostInstance>(null);
  const lineRefs = useRef(new Map<number, HostInstance>());
  const { isUserScrolling, onScrollStart, onScrollStop } = useScrollPause();
  const { mcFilter, fontScale, showRhymeHighlights, viewMode } = settings;
  const references = useMemo(() => video.references ?? [], [video.references]);

  const speakerMeta = useMemo(() => buildSpeakerMetaMap(video), [video]);
  const syllablesByLine = useMemo(() => buildRhymeSyllablesByLineId(video.rhymeTags), [video.rhymeTags]);
  const blocks = useMemo(
    () => filterContentBlocks(buildContentBlocks(video.lines, video.verseGroups), mcFilter, speakerMeta),
    [video.lines, video.verseGroups, mcFilter, speakerMeta]
  );
  const annotationCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const annotation of annotations) counts.set(annotation.lineId, (counts.get(annotation.lineId) ?? 0) + 1);
    return counts;
  }, [annotations]);

  const activeIndex = useSyncExternalStore(
    player.timeStore.subscribe,
    () => activeLineAt(video, player.timeStore.get(), mcFilter, speakerMeta).activeIndex
  );
  const effectiveIndex = getEffectiveActiveIndex(video.lines, activeIndex, mcFilter, speakerMeta);

  const seekTime = useCallback((seconds: number) => player.seekTo(seconds), [player]);
  useMcFilterAutoSeek({ lines: video.lines, activeIndex: activeIndex ?? 0, mcFilter, speakerMetaMap: speakerMeta, onSeek: seekTime });

  const registerRef = useCallback((index: number, view: HostInstance | null) => {
    if (view) lineRefs.current.set(index, view);
    else lineRefs.current.delete(index);
  }, []);
  const seekLine = useCallback((line: LyricLine) => player.seekTo(line.timestamp, { play: true }), [player]);

  const centreLine = useCallback(
    (index: number, animated: boolean) => {
      const row = lineRefs.current.get(index);
      const content = contentRef.current;
      if (!row || !content) return;
      row.measureLayout(content, (_x, y, _w, height) => {
        scrollRef.current?.scrollTo({ y: Math.max(0, y - viewportHeight / 2 + height / 2), animated });
      });
    },
    [viewportHeight]
  );

  const revealIndex = useRef(revealOnMount ? effectiveIndex : null);
  useEffect(() => {
    const index = revealIndex.current;
    if (index === null) return;
    revealIndex.current = null;
    const timer = setTimeout(() => centreLine(index, false), 300);
    return () => clearTimeout(timer);
  }, [centreLine]);

  useEffect(() => {
    if (viewMode === 'plain' || !player.isPlaying || isUserScrolling || activeIndex === null || effectiveIndex === null) return;
    const activeLine = video.lines[activeIndex];
    if (activeLine && !isLineVisibleForMcFilter(activeLine, mcFilter, speakerMeta)) return;
    centreLine(effectiveIndex, true);
  }, [activeIndex, centreLine, effectiveIndex, isUserScrolling, mcFilter, player.isPlaying, speakerMeta, video.lines, viewMode]);

  const renderLine = ({ line, index }: LineItem, inGroup = false) => {
    if (!isLineVisibleForMcFilter(line, mcFilter, speakerMeta)) return null;
    const speaker = getSpeakerDisplayName(line.speaker, speakerMeta);
    const showSpeaker = !inGroup && speaker && isNewSpeakerTurn(video.lines, index);
    return (
      <Fragment key={line.id}>
        {showSpeaker ? <Text className="pt-6 text-sm font-semibold uppercase tracking-widest text-accent">{speaker}</Text> : null}
        <LyricLineRow
          line={line}
          index={index}
          distance={Math.min(Math.abs(index - (effectiveIndex ?? -1)), 4)}
          fontScale={fontScale}
          syllables={syllablesByLine.get(line.id)}
          showRhymes={showRhymeHighlights}
          lineReferences={getLineScopedReferencesForLine(references, line.id)}
          highlightReferences={getHighlightReferencesForLine(references, line.id)}
          context={context}
          annotationCount={annotationCounts.get(line.id) ?? 0}
          registerRef={registerRef}
          onSeek={seekLine}
          onOpenAnnotations={setAnnotatingLine}
        />
      </Fragment>
    );
  };

  const synced = blocks.length === 0 ? (
    <Text className="py-8 text-center text-sm text-fg-muted">
      No lines for this MC. Choose All in settings to see the full battle.
    </Text>
  ) : (
    blocks.map((block) => {
      if (block.kind === 'ungrouped') return block.items.map((item) => renderLine(item));
      const first = block.items[0];
      const speaker = first ? getSpeakerDisplayName(first.line.speaker, speakerMeta) : '';
      return (
        <Fragment key={block.group.id}>
          {first && speaker && isNewSpeakerTurn(video.lines, first.index) ? (
            <Text className="pt-6 text-sm font-semibold uppercase tracking-widest text-accent">{speaker}</Text>
          ) : null}
          <VerseGroupCard
            group={block.group}
            isActive={block.items.some(({ index }) => index === activeIndex)}
            references={getReferencesForVerseGroup(references, block.group.id)}
            context={context}
          >
            {block.items.map((item) => renderLine(item, true))}
          </VerseGroupCard>
        </Fragment>
      );
    })
  );

  const plain = video.lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => isLineVisibleForMcFilter(line, mcFilter, speakerMeta))
    .map(({ line, index }) => {
      const speaker = getSpeakerDisplayName(line.speaker, speakerMeta);
      return (
        <Fragment key={line.id}>
          {speaker && isNewSpeakerTurn(video.lines, index) ? (
            <Text className="pt-5 text-sm font-semibold uppercase tracking-widest text-accent">{speaker}</Text>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => seekLine(line)} className="flex-row py-1">
            <Text className="w-12 pt-0.5 font-mono text-xs text-fg-subtle">{formatTimestamp(line.timestamp)}</Text>
            <Text className="flex-1 text-fg" style={{ fontSize: plainFontSize(fontScale) }}>
              <RhymeText text={line.text} syllables={syllablesByLine.get(line.id)} enabled={showRhymeHighlights} />
            </Text>
          </Pressable>
        </Fragment>
      );
    });

  return (
    <View className="flex-1">
      <View className="flex-row items-center justify-between border-b border-line px-4 py-2">
        <Text className="text-[11px] font-bold uppercase tracking-widest text-fg-subtle">
          {viewMode === 'plain' ? 'Plain view' : 'Synced view'}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Lyrics settings"
          onPress={() => setSettingsOpen(true)}
          hitSlop={10}
          className="flex-row items-center"
        >
          <Ionicons name="options-outline" size={20} color={colors.fg} />
        </Pressable>
      </View>
      <ScrollView
        ref={scrollRef}
        testID="lyrics-scroll"
        className="flex-1"
        onScrollBeginDrag={onScrollStart}
        onMomentumScrollBegin={onScrollStart}
        onScrollEndDrag={onScrollStop}
        onMomentumScrollEnd={onScrollStop}
      >
        <View ref={contentRef} collapsable={false} className="px-4 pb-24 pt-4">
          {viewMode === 'plain' ? plain : synced}
        </View>
      </ScrollView>
      <LyricsSettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        artists={video.artists}
        hasRhymeTags={(video.rhymeTags?.length ?? 0) > 0}
        onChange={onSettingChange}
      />
      <AnnotationsSheet
        line={annotatingLine}
        annotations={annotatingLine ? getAnnotationsForLine(annotations, annotatingLine.id) : []}
        onClose={() => setAnnotatingLine(null)}
      />
    </View>
  );
}
