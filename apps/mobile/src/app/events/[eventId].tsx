import { useMemo } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import {
  eventBattlesQueryOptions,
  eventDetailQueryOptions,
  leagueEventsHref,
  mostViewedFirst,
  resolveEventImage,
  type EventBattleSummary,
  type EventDetail,
} from '@battlerapph/data';
import { formatShortDate } from '@battlerapph/utils';
import { Tappable, Thumbnail } from '#/components/cards';
import { QueryScreen } from '#/components/QueryScreen';
import { ShareButton } from '#/components/ShareButton';
import { EmptyState, Label, Loading, SectionTitle } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { firstParam } from '#/lib/route-params';

function matchup(battle: EventBattleSummary): string {
  return battle.emcees.map((emcee) => emcee.alias).join(' vs ');
}

function EventView({
  event,
  battles,
  battlesLoading,
}: {
  event: EventDetail;
  battles: EventBattleSummary[];
  battlesLoading: boolean;
}) {
  const poster = resolveEventImage(event);
  const path = `/events/${event.slug ?? event._id}`;

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="px-4 pb-12 pt-4">
      <Stack.Screen
        options={{ title: event.name, headerRight: () => <ShareButton title={event.name} path={path} /> }}
      />
      {poster ? (
        <Image source={{ uri: poster }} className="aspect-[3/4] w-40 bg-surface" resizeMode="cover" />
      ) : null}
      {event.league ? (
        <Tappable href={leagueEventsHref(event.league._id)} label={event.league.name} className="mt-4">
          <Label className="text-accent">{event.league.name}</Label>
        </Tappable>
      ) : null}
      <Text className="mt-2 text-3xl font-black uppercase text-fg">{event.name}</Text>
      <View className="mt-5 flex-row flex-wrap gap-x-8 gap-y-3 border-t border-line pt-4">
        <View>
          <Label>Date</Label>
          <Text className="mt-1 text-sm text-fg">{formatShortDate(event.date)}</Text>
        </View>
        {event.location?.name ? (
          <View>
            <Label>Location</Label>
            <Tappable
              href={`/locations/${event.location.slug ?? event.location._id}`}
              label={event.location.name}
            >
              <Text className="mt-1 text-sm text-accent">{event.location.name}</Text>
            </Tappable>
          </View>
        ) : null}
        <View>
          <Label>Battles</Label>
          <Text className="mt-1 text-sm text-fg">{battlesLoading ? '-' : battles.length}</Text>
        </View>
      </View>

      <SectionTitle title="Card" />
      {battlesLoading ? (
        <Loading />
      ) : battles.length === 0 ? (
        <EmptyState
          title="No battles logged yet"
          hint="Battles from this event appear here once they are added to the archive."
        />
      ) : (
        battles.map((battle) => (
          <Tappable
            key={battle._id}
            href={`/battles/${battle.slug ?? battle._id}`}
            label={battle.name}
            className="flex-row items-center border-b border-line py-3"
          >
            <View className="w-28">
              <Thumbnail youtubeId={battle.youtubeId} />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-base font-black uppercase text-fg" numberOfLines={2}>
                {battle.name}
              </Text>
              <Text className="mt-1 text-xs text-fg-muted" numberOfLines={1}>
                {matchup(battle)}
              </Text>
            </View>
          </Tappable>
        ))
      )}
    </ScrollView>
  );
}

export default function EventScreen() {
  const handle = firstParam(useLocalSearchParams<{ eventId: string }>().eventId);
  const event = useAppQuery(eventDetailQueryOptions(handle));
  const battles = useAppQuery({
    ...eventBattlesQueryOptions(event.data?._id),
    enabled: Boolean(event.data?._id),
  });

  const orderedBattles = useMemo(() => mostViewedFirst(battles.data ?? []), [battles.data]);

  return (
    <QueryScreen query={event}>
      {(data) => (
        <EventView event={data} battles={orderedBattles} battlesLoading={battles.isPending} />
      )}
    </QueryScreen>
  );
}
