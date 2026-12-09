import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { referenceLeaderboardsQueryOptions, type ReferenceLeaderboardEntry } from '@battlerapph/data';
import { Tappable } from '#/components/cards';
import { ErrorScreen } from '#/components/fallbacks';
import { Loading, SectionTitle } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { LEADERBOARDS } from '#/lib/leaderboards';
import { leaderboardEntryHref } from '#/lib/links';


function EntryRow({ entry }: { entry: ReferenceLeaderboardEntry }) {
  const href = leaderboardEntryHref(entry);
  const body = (
    <View className="flex-row items-center border-b border-line py-2.5">
      <Text className="w-8 text-sm font-bold text-fg-subtle">{entry.rank}</Text>
      <View className="flex-1">
        <Text className={`text-sm ${href ? 'text-fg' : 'text-fg-muted'}`} numberOfLines={2}>
          {entry.label}
        </Text>
        {entry.subtitle ? (
          <Text className="text-[11px] text-fg-subtle" numberOfLines={1}>
            {entry.subtitle}
          </Text>
        ) : null}
      </View>
      <Text className="ml-2 text-[11px] uppercase text-fg-muted">
        {entry.referenceCount} ref{entry.referenceCount === 1 ? '' : 's'}
      </Text>
    </View>
  );
  return href ? (
    <Tappable href={href} label={entry.label}>
      {body}
    </Tappable>
  ) : (
    body
  );
}

export default function StatsScreen() {
  const query = useAppQuery(referenceLeaderboardsQueryOptions());
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorScreen onRetry={() => void query.refetch()} />;

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerClassName="px-4 pb-12"
      refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />}
    >
      <Text className="mt-4 text-sm leading-5 text-fg-muted">
        Who gets cited most across the archive: emcees, events, leagues, lines and verse groups,
        including parody callouts.
      </Text>
      {LEADERBOARDS.map((board) => {
        const entries = query.data[board.key] ?? [];
        return (
          <View key={board.key}>
            <SectionTitle title={board.title} />
            <Text className="mb-2 text-xs text-fg-subtle">{board.description}</Text>
            {entries.length === 0 ? (
              <Text className="text-xs text-fg-muted">{board.empty}</Text>
            ) : (
              entries.map((entry) => <EntryRow key={`${board.key}-${entry.rank}-${entry.label}`} entry={entry} />)
            )}
          </View>
        );
      })}
      <Text className="mt-10 border-t border-line pt-4 text-[11px] uppercase text-fg-subtle">
        Counts reflect published references only.
      </Text>
    </ScrollView>
  );
}
