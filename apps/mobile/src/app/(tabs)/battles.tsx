import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import type { BattleHit } from '@battlerapph/data';
import { BattleCard } from '#/components/cards';
import { InfiniteList } from '#/components/InfiniteList';
import { SearchField } from '#/components/SearchField';
import { Button, Chip, EmptyState } from '#/components/ui';
import { battlesListQuery } from '#/data/lists';
import { useAppInfiniteQuery } from '#/data/use-app-query';
import { useDebouncedValue } from '#/hooks/use-debounced-value';
import { useSyncedState } from '#/hooks/use-synced-state';
import { flattenPages, totalOf } from '#/lib/paging';
import { BATTLE_SORTS, parseBattlesParams } from '#/lib/route-params';

export default function BattlesScreen() {
  const initial = parseBattlesParams(useLocalSearchParams());
  const [text, setText] = useSyncedState(initial.q);
  const [sort, setSort] = useSyncedState(initial.sort);
  const q = useDebouncedValue(text).trim();
  const query = useAppInfiniteQuery(battlesListQuery({ q, sort }));

  return (
    <InfiniteList<BattleHit>
      testID="battles-list"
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
      keyOf={(battle) => battle._id}
      renderItem={(battle) => <BattleCard battle={battle} />}
      header={
        <>
          <SearchField
            label="Filter battles"
            placeholder="Filter by matchup or league…"
            value={text}
            onChangeText={setText}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            {BATTLE_SORTS.map((option) => (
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
          title={q ? `No battles match “${q}”` : 'No battles yet'}
          hint={
            q
              ? 'Try an emcee alias, or the league name on its own.'
              : 'Battles appear here once their transcripts are published.'
          }
          action={q ? <Button label="Clear filter" onPress={() => setText('')} /> : undefined}
        />
      }
    />
  );
}
