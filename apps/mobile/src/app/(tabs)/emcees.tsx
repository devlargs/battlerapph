import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import type { EmceeHit } from '@battlerapph/data';
import { EmceeRow } from '#/components/cards';
import { InfiniteList } from '#/components/InfiniteList';
import { SearchField } from '#/components/SearchField';
import { Button, Chip, EmptyState } from '#/components/ui';
import { emceesListQuery } from '#/data/lists';
import { useAppInfiniteQuery } from '#/data/use-app-query';
import { useDebouncedValue } from '#/hooks/use-debounced-value';
import { useSyncedState } from '#/hooks/use-synced-state';
import { flattenPages, totalOf } from '#/lib/paging';
import { EMCEE_SORTS, parseEmceesParams } from '#/lib/route-params';

export default function EmceesScreen() {
  const initial = parseEmceesParams(useLocalSearchParams());
  const [text, setText] = useSyncedState(initial.q);
  const [sort, setSort] = useSyncedState(initial.sort);
  const q = useDebouncedValue(text).trim();
  const query = useAppInfiniteQuery(emceesListQuery({ q, sort }));

  return (
    <InfiniteList<EmceeHit>
      testID="emcees-list"
      items={flattenPages(query.data?.pages)}
      total={totalOf(query.data?.pages)}
      isPending={query.isPending}
      isError={query.isError}
      isRefetching={query.isRefetching}
      isFetchingNextPage={query.isFetchingNextPage}
      hasNextPage={query.hasNextPage}
      resetKey={`${q}|${sort}`}
      onEndReached={() => void query.fetchNextPage()}
      onRefresh={() => void query.refetch()}
      onRetry={() => void query.refetch()}
      keyOf={(emcee) => emcee._id}
      renderItem={(emcee) => <EmceeRow emcee={emcee} />}
      header={
        <>
          <SearchField
            label="Filter emcees"
            placeholder="Filter by name or alias…"
            value={text}
            onChangeText={setText}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            {EMCEE_SORTS.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                selected={sort === option.value}
                onPress={() => setSort(option.value)}
              />
            ))}
          </ScrollView>
        </>
      }
      empty={
        <EmptyState
          title={q ? `No emcees match “${q}”` : 'No emcees yet'}
          action={q ? <Button label="Clear filter" onPress={() => setText('')} /> : undefined}
        />
      }
    />
  );
}
