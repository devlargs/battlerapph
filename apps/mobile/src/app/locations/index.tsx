import { useState } from 'react';
import { FlatList, RefreshControl, ScrollView, Text, View } from 'react-native';
import { locationPath, locationsQueryOptions } from '@battlerapph/data';
import { Tappable } from '#/components/cards';
import { ErrorScreen } from '#/components/fallbacks';
import { Chip, EmptyState, Label, Loading } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { ALL_REGIONS, filterByRegion, regionsOf } from '#/lib/locations';

export default function VenuesScreen() {
  const query = useAppQuery(locationsQueryOptions());
  const [region, setRegion] = useState(ALL_REGIONS);

  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorScreen onRetry={() => void query.refetch()} />;

  const locations = query.data.locations;
  const regions = regionsOf(locations);
  const visible = filterByRegion(locations, region);

  return (
    <FlatList
      className="flex-1 bg-bg"
      contentContainerClassName="px-4 pb-10"
      data={visible}
      keyExtractor={(location) => location._id}
      refreshControl={
        <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />
      }
      ListHeaderComponent={
        regions.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="py-3">
            <Chip
              label={`All · ${locations.length}`}
              selected={region === ALL_REGIONS}
              onPress={() => setRegion(ALL_REGIONS)}
            />
            {regions.map((value) => (
              <Chip key={value} label={value} selected={region === value} onPress={() => setRegion(value)} />
            ))}
          </ScrollView>
        ) : (
          <View className="h-3" />
        )
      }
      ItemSeparatorComponent={() => <View className="h-3" />}
      ListEmptyComponent={<EmptyState title="No venues in this region" />}
      renderItem={({ item }) => (
        <Tappable href={locationPath(item)} label={item.name} className="border border-line bg-surface p-4">
          {item.region ? <Label className="text-accent">{item.region}</Label> : null}
          <Text className="mt-1 text-lg font-black uppercase text-fg">{item.name}</Text>
          {item.address ? <Text className="mt-1 text-sm text-fg-muted">{item.address}</Text> : null}
        </Tappable>
      )}
    />
  );
}
