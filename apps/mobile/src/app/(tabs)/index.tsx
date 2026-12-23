import { useRef } from 'react';
import { RefreshControl, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { router, useScrollToTop } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  HOME_RECENT_LIMIT,
  HOME_ROSTER_POOL,
  emceesSearchQueryOptions,
  eventsSearchQueryOptions,
  battlesSearchQueryOptions,
  featuredBattleQueryOptions,
  homeBattleLeague,
  homeBattlePath,
  homeEmceeMatchup,
  locationPath,
  locationsQueryOptions,
  recentBattlesQueryOptions,
  siteStatsQueryOptions,
  type HomeBattle,
} from '@battlerapph/data';
import { currentMonthYear, formatMonthYearLabel, formatViewCount } from '@battlerapph/utils';
import { Avatar, BattleCard, EventRow, Tappable, Thumbnail } from '#/components/cards';
import { ErrorScreen } from '#/components/fallbacks';
import { Button, EmptyState, Label, Loading, SectionTitle } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { watchHref } from '#/lib/links';

const ROSTER_SHOWN = 16;

function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Tappable href={href} label={label}>
      <Text className="text-[11px] font-bold uppercase tracking-widest text-accent">{label} →</Text>
    </Tappable>
  );
}

function Featured({ battle, monthYear }: { battle: HomeBattle; monthYear: string }) {
  const handle = battle.slug ?? battle._id;
  return (
    <Tappable href={homeBattlePath(battle)} label={homeEmceeMatchup(battle.emcees)} className="border border-line-strong bg-surface">
      <Thumbnail youtubeId={battle.youtubeId} />
      <View className="p-4">
        <View className="flex-row flex-wrap gap-2">
          <Text className="bg-accent px-2 py-1 text-[10px] font-bold uppercase text-accent-fg">
            Battle of the month
          </Text>
          <Text className="border border-line-strong px-2 py-1 text-[10px] font-bold uppercase text-fg-muted">
            {formatMonthYearLabel(monthYear)}
          </Text>
          <Text className="border border-line-strong px-2 py-1 text-[10px] font-bold uppercase text-fg-muted">
            {homeBattleLeague(battle)}
          </Text>
        </View>
        <Text className="mt-4 text-3xl font-black uppercase text-fg">{homeEmceeMatchup(battle.emcees)}</Text>
        <View className="mt-4 flex-row items-center justify-between">
          <Button label="Watch with transcript" variant="solid" onPress={() => router.push(watchHref(handle) as never)} />
          <Text className="text-xs text-fg-subtle">{formatViewCount(battle.youtubeViews)} views</Text>
        </View>
      </View>
    </Tappable>
  );
}

function HomeBattleRow({ battle }: { battle: HomeBattle }) {
  return (
    <Tappable href={homeBattlePath(battle)} label={homeEmceeMatchup(battle.emcees)} className="mb-3 border border-line bg-surface">
      <Thumbnail youtubeId={battle.youtubeId} />
      <View className="p-3">
        <Label className="text-accent">{homeBattleLeague(battle)}</Label>
        <Text className="mt-1 text-lg font-black uppercase text-fg">{homeEmceeMatchup(battle.emcees)}</Text>
      </View>
    </Tappable>
  );
}

export default function HomeScreen() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  useScrollToTop(scrollRef);
  const queryClient = useQueryClient();
  const monthYear = currentMonthYear();

  const featured = useAppQuery(featuredBattleQueryOptions(monthYear));
  const recent = useAppQuery(recentBattlesQueryOptions(HOME_RECENT_LIMIT, featured.data?.battle._id));
  const stats = useAppQuery(siteStatsQueryOptions());
  const topBattles = useAppQuery(battlesSearchQueryOptions({ query: '', sortBy: 'highest_viewed', page: 1 }));
  const roster = useAppQuery(
    emceesSearchQueryOptions({ query: '', sortBy: 'alias_asc', page: 1, limit: HOME_ROSTER_POOL })
  );
  const events = useAppQuery(eventsSearchQueryOptions({ query: '', sortBy: 'date_desc', page: 1 }));
  const venues = useAppQuery(locationsQueryOptions());

  if (featured.isPending) return <Loading />;
  if (featured.isError && recent.isError) {
    return <ErrorScreen onRetry={() => void queryClient.refetchQueries({ type: 'active' })} />;
  }

  const rosterHits = (roster.data?.hits ?? []).filter((e) => e.imageSource?.trim()).slice(0, ROSTER_SHOWN);
  const totals = [
    { label: 'Battles', value: stats.data?.battles },
    { label: 'Emcees', value: stats.data?.emcees },
    { label: 'Events', value: stats.data?.events },
    { label: 'Venues', value: stats.data?.locations },
  ];

  return (
    <ScrollView
      ref={scrollRef}
      testID="home"
      className="flex-1 bg-bg"
      contentContainerClassName="px-4 pb-12 pt-4"
      refreshControl={
        <RefreshControl
          refreshing={featured.isRefetching}
          onRefresh={() => void queryClient.refetchQueries({ type: 'active' })}
        />
      }
    >
      {featured.data ? (
        <Featured battle={featured.data.battle} monthYear={featured.data.monthYear} />
      ) : (
        <EmptyState
          title="No featured battle this month"
          hint="Nothing has been picked yet. Browse the full directory in the meantime."
          action={<Button label="All battles" onPress={() => router.navigate('/battles')} />}
        />
      )}

      <View className="mt-6 flex-row flex-wrap border-y border-line py-4">
        {totals.map((stat) => (
          <View key={stat.label} className="w-1/2 py-2">
            <Text className="text-3xl font-black text-fg">{stat.value?.toLocaleString() ?? '-'}</Text>
            <Label className="mt-1">{stat.label}</Label>
          </View>
        ))}
      </View>

      <SectionTitle title="Freshly transcribed" action={<SeeAll href="/battles?sort=recent" label="All battles" />} />
      {(recent.data ?? []).length === 0 ? (
        <EmptyState title="No transcripts yet" />
      ) : (
        (recent.data ?? []).map((battle) => <HomeBattleRow key={battle._id} battle={battle} />)
      )}

      <SectionTitle title="Most watched" action={<SeeAll href="/battles" label="All battles" />} />
      {(topBattles.data?.hits ?? []).slice(0, 8).map((battle) => (
        <View key={battle._id} className="mb-3">
          <BattleCard battle={battle} />
        </View>
      ))}

      {rosterHits.length > 0 ? (
        <>
          <SectionTitle title="The roster" action={<SeeAll href="/emcees" label="All emcees" />} />
          <View className="flex-row flex-wrap">
            {rosterHits.map((emcee) => (
              <Tappable key={emcee._id} href={`/emcees/${emcee.slug ?? emcee._id}`} label={emcee.alias} className="w-1/4 p-1">
                <Avatar uri={emcee.imageSource} name={emcee.alias} size={76} />
                <Text className="mt-1 text-xs font-bold uppercase text-fg" numberOfLines={1}>
                  {emcee.alias}
                </Text>
              </Tappable>
            ))}
          </View>
        </>
      ) : null}

      <SectionTitle title="Latest events" action={<SeeAll href="/events" label="All events" />} />
      {(events.data?.hits ?? []).slice(0, 3).map((event) => (
        <View key={event._id} className="mb-3">
          <EventRow event={event} />
        </View>
      ))}

      {(venues.data?.locations ?? []).length > 0 ? (
        <>
          <SectionTitle title="Where it went down" action={<SeeAll href="/locations" label="All venues" />} />
          {(venues.data?.locations ?? []).slice(0, 4).map((venue) => (
            <Tappable key={venue._id} href={locationPath(venue)} label={venue.name} className="mb-3 border border-line bg-surface p-3">
              <Text className="text-lg font-black uppercase text-fg">{venue.name}</Text>
              {venue.province ? <Label className="mt-1 text-accent">{venue.province}</Label> : null}
            </Tappable>
          ))}
        </>
      ) : null}

      <View className="mt-10 border-y-2 border-accent bg-bg-inset p-5">
        <Label className="text-accent">Search everything</Label>
        <Text className="mt-3 text-2xl font-black uppercase text-fg">Every bar in the archive is searchable</Text>
        <Text className="mt-3 text-sm text-fg-muted">
          Look up a punchline, a name-drop, or a whole verse. Results link straight to the timestamp in the video.
        </Text>
        <View className="mt-5 flex-row">
          <Button label="Search" variant="solid" onPress={() => router.push('/search')} />
        </View>
      </View>
    </ScrollView>
  );
}
