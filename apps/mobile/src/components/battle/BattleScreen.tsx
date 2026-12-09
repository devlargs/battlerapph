import { useEffect, useMemo } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import YoutubePlayer from 'react-native-youtube-iframe';
import {
  battleDetailQueryOptions,
  fetchBattleAnnotations,
  mapBattleDetailToWatchContext,
  resolveBattleYoutubeId,
  type BattleDetail,
  type ReferenceDisplayContext,
} from '@battlerapph/data';
import { QueryScreen } from '#/components/QueryScreen';
import { ShareButton } from '#/components/ShareButton';
import { useAppQuery } from '#/data/use-app-query';
import { useBattlePlayer } from '#/hooks/use-battle-player';
import { useLyricsSettings } from '#/hooks/use-lyrics-settings';
import { useSyncedState } from '#/hooks/use-synced-state';
import { battleHeading, lyricsVideoOf } from '#/lib/battle-lyrics';
import { initialBattleTab, type BattleTab as TabName } from '#/lib/battle-screen';
import { BattleTab } from './BattleTab';
import { LyricsPane } from './LyricsPane';

const TABS: { name: TabName; label: string }[] = [
  { name: 'lyrics', label: 'Lyrics' },
  { name: 'battle', label: 'Battle' },
];

function referenceContextOf(battle: BattleDetail): ReferenceDisplayContext {
  const context = mapBattleDetailToWatchContext(battle);
  const video = lyricsVideoOf(battle);
  return {
    lines: video?.lines ?? [],
    verseGroups: video?.verseGroups ?? [],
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
  };
}

function BattleView({ battle, watch, startTime }: { battle: BattleDetail; watch: boolean; startTime: number | null }) {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  const [tab, setTab] = useSyncedState<TabName>(initialBattleTab(watch));
  const { playerRef, timeStore, isPlaying, onReady, onChangeState, seekTo } = useBattlePlayer(startTime ?? 0);
  const lyricsPlayer = useMemo(() => ({ timeStore, isPlaying, seekTo }), [timeStore, isPlaying, seekTo]);
  const videoId = resolveBattleYoutubeId(battle);
  const video = useMemo(() => lyricsVideoOf(battle), [battle]);
  const context = useMemo(() => referenceContextOf(battle), [battle]);
  const { settings, update } = useLyricsSettings(video?.artists.length ?? 0);
  const annotations = useAppQuery({
    queryKey: ['battle-annotations', battle._id],
    queryFn: () => fetchBattleAnnotations(battle._id),
    enabled: Boolean(video),
  });
  const playerHeight = landscape ? height : Math.round((width * 9) / 16);
  const title = battleHeading(battle);
  const handle = battle.slug ?? battle._id;
  useEffect(() => {
    if (startTime !== null) seekTo(startTime);
  }, [startTime, seekTo]);

  return (
    <View className="flex-1 bg-bg">
      <Stack.Screen
        options={{
          title,
          headerShown: !landscape,
          headerRight: () => <ShareButton title={title} path={`/battles/${handle}`} />,
        }}
      />
      <StatusBar hidden={landscape} />
      <View style={{ height: playerHeight }} className="w-full bg-black" testID="player">
        {videoId ? (
          <YoutubePlayer
            ref={playerRef}
            width={width}
            height={playerHeight}
            videoId={videoId}
            play={isPlaying}
            onReady={onReady}
            onChangeState={onChangeState}
            initialPlayerParams={{ start: startTime ?? undefined }}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-xs font-bold uppercase tracking-widest text-fg-subtle">No video linked</Text>
          </View>
        )}
      </View>
      <View className="flex-1" style={landscape ? { display: 'none' } : undefined}>
        <View accessibilityRole="tablist" className="flex-row border-b border-line">
          {TABS.map((item) => {
            const selected = tab === item.name;
            return (
              <Pressable
                key={item.name}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setTab(item.name)}
                className={`flex-1 items-center py-3 ${selected ? 'border-b-2 border-accent' : ''}`}
              >
                <Text className={`text-xs font-bold uppercase tracking-widest ${selected ? 'text-fg' : 'text-fg-subtle'}`}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View className="flex-1" style={tab === 'lyrics' ? undefined : { display: 'none' }} testID="lyrics-pane">
          {video ? (
            <LyricsPane
              video={video}
              context={context}
              player={lyricsPlayer}
              settings={settings}
              onSettingChange={update}
              annotations={annotations.data ?? []}
              viewportHeight={Math.max(200, height - playerHeight - 160)}
              revealOnMount={startTime !== null}
            />
          ) : (
            <View className="flex-1 items-center justify-center px-6">
              <Text className="text-center text-xs font-bold uppercase tracking-widest text-fg-subtle">
                No synced lyrics for watch mode yet.
              </Text>
            </View>
          )}
        </View>
        <View className="flex-1" style={tab === 'battle' ? undefined : { display: 'none' }} testID="battle-pane">
          <BattleTab battle={battle} />
        </View>
      </View>
    </View>
  );
}

export function BattleScreen({ handle, watch, startTime }: { handle: string; watch: boolean; startTime: number | null }) {
  const query = useAppQuery(battleDetailQueryOptions(handle));
  return (
    <QueryScreen query={query}>
      {(battle) => <BattleView battle={battle} watch={watch} startTime={startTime} />}
    </QueryScreen>
  );
}
