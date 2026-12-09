import { Image, Linking, Platform, ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import {
  formatLocationPlace,
  locationDetailQueryOptions,
  locationEventsQueryOptions,
  locationPath,
  type LocationDetail,
  type LocationEvent,
} from '@battlerapph/data';
import { EventRow } from '#/components/cards';
import { QueryScreen } from '#/components/QueryScreen';
import { ShareButton } from '#/components/ShareButton';
import { Button, EmptyState, Label, Loading, SectionTitle } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { mapsUrl } from '#/lib/links';
import { firstParam } from '#/lib/route-params';

function VenueView({
  location,
  events,
  eventsLoading,
}: {
  location: LocationDetail;
  events: LocationEvent[];
  eventsLoading: boolean;
}) {
  const place = formatLocationPlace(location);
  const openMaps = () =>
    void Linking.openURL(mapsUrl(Platform.OS === 'ios' ? 'ios' : 'android', location));

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="px-4 pb-12 pt-4">
      <Stack.Screen
        options={{
          title: location.name,
          headerRight: () => <ShareButton title={location.name} path={locationPath(location)} />,
        }}
      />
      {location.imageSource ? (
        <Image source={{ uri: location.imageSource }} className="aspect-video w-full bg-surface" />
      ) : null}
      {place ? <Label className="mt-4 text-accent">{place}</Label> : null}
      <Text className="mt-2 text-3xl font-black uppercase text-fg">{location.name}</Text>
      {location.address ? <Text className="mt-2 text-sm text-fg-muted">{location.address}</Text> : null}
      {location.googleEmbedUrl ? (
        <View className="mt-4 flex-row">
          <Button label="Open in Maps" variant="solid" onPress={openMaps} />
        </View>
      ) : null}

      <SectionTitle title="Events held here" />
      {eventsLoading ? (
        <Loading />
      ) : events.length === 0 ? (
        <EmptyState title="No events logged at this venue yet" />
      ) : (
        events.map((event) => (
          <View key={event._id} className="mb-3">
            <EventRow event={{ ...event, leagueName: event.league?.name }} />
          </View>
        ))
      )}
    </ScrollView>
  );
}

export default function VenueScreen() {
  const handle = firstParam(useLocalSearchParams<{ locationId: string }>().locationId);
  const location = useAppQuery(locationDetailQueryOptions(handle));
  const events = useAppQuery({
    ...locationEventsQueryOptions(location.data?._id),
    enabled: Boolean(location.data?._id),
  });

  return (
    <QueryScreen query={location}>
      {(data) => (
        <VenueView location={data} events={events.data ?? []} eventsLoading={events.isPending} />
      )}
    </QueryScreen>
  );
}
