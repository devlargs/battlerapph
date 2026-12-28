import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { eventFilterLeaguesQueryOptions, findLeague, type EventHit } from '@battlerapph/data';
import { EventRow } from '#/components/cards';
import { InfiniteList } from '#/components/InfiniteList';
import { SearchField } from '#/components/SearchField';
import { Button, Chip, EmptyState } from '#/components/ui';
import { eventsListQuery } from '#/data/lists';
import { useAppInfiniteQuery, useAppQuery } from '#/data/use-app-query';
import { useDebouncedValue } from '#/hooks/use-debounced-value';
import { useSyncedState } from '#/hooks/use-synced-state';
import { flattenPages, totalOf } from '#/lib/paging';
import { EVENT_SORTS, parseEventsParams } from '#/lib/route-params';

export default function EventsScreen() {
  const initial = parseEventsParams(useLocalSearchParams());
  const [text, setText] = useSyncedState(initial.q);
  const [sort, setSort] = useSyncedState(initial.sort);
  const [league, setLeague] = useSyncedState(initial.league);
  const q = useDebouncedValue(text).trim();
  const leaguesQuery = useAppQuery(eventFilterLeaguesQueryOptions());
  const leagues = leaguesQuery.data ?? [];
  const leagueId = findLeague(leagues, league)?._id ?? league;
  const query = useAppInfiniteQuery({
    ...eventsListQuery({ q, sort, league: leagueId }),
    enabled: !league || !leaguesQuery.isPending,
  });
  const hasFilter = Boolean(q || league);

  return (
    <InfiniteList<EventHit>
      testID="events-list"
      items={flattenPages(query.data?.pages)}
      total={totalOf(query.data?.pages)}
      isPending={query.isPending}
      isError={query.isError}
      isRefetching={query.isRefetching}
      isFetchingNextPage={query.isFetchingNextPage}
      hasNextPage={query.hasNextPage}
      resetKey={`${q}|${sort}|${leagueId}`}
      onEndReached={() => void query.fetchNextPage()}
      onRefresh={() => void query.refetch()}
      onRetry={() => void query.refetch()}
      keyOf={(event) => event._id}
      renderItem={(event) => <EventRow event={event} />}
      header={
        <>
          <SearchField label="Filter events" placeholder="Filter events…" value={text} onChangeText={setText} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            {EVENT_SORTS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={sort === option.value}
                onPress={() => setSort(option.value)}
              />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
            <Chip label="All leagues" selected={!league} onPress={() => setLeague('')} />
            {leagues.map((option) => (
              <Chip
                key={option._id}
                label={option.name}
                selected={leagueId === option._id}
                onPress={() => setLeague(option._id)}
              />
            ))}
          </ScrollView>
        </>
      }
      empty={
        <EmptyState
          title={q ? `No events match “${q}”` : 'No events found'}
          hint={
            hasFilter
              ? 'Try a different league, or clear the filter to see everything.'
              : 'Events appear here once they are added to the archive.'
          }
          action={
            hasFilter ? (
              <Button
                label="Clear filters"
                onPress={() => {
                  setText('');
                  setLeague('');
                }}
              />
            ) : undefined
          }
        />
      }
    />
  );
}
