import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { keepPreviousData } from '@tanstack/react-query';
import { battlePath, emceePath, eventPath, queryOmnisearch } from '@battlerapph/data';
import { formatTimestamp, formatShortDate } from '@battlerapph/utils';
import { SearchField } from '#/components/SearchField';
import { EmptyState, Label, Loading } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { useDebouncedValue } from '#/hooks/use-debounced-value';
import { useSyncedState } from '#/hooks/use-synced-state';
import { verseHref } from '#/lib/links';
import { hasAnyResult, limitResults, searchTerm } from '#/lib/search';

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="mt-6">
      <Label className="mb-2">{label}</Label>
      {children}
    </View>
  );
}

function Result({ title, detail, href }: { title: string; detail?: string; href: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={() => router.replace(href as never)}
      className="border-b border-line py-3 active:opacity-70"
    >
      <Text className="text-base font-bold text-fg" numberOfLines={2}>
        {title}
      </Text>
      {detail ? (
        <Text className="mt-0.5 text-xs text-fg-subtle" numberOfLines={1}>
          {detail}
        </Text>
      ) : null}
    </Pressable>
  );
}

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [text, setText] = useSyncedState('');
  const term = searchTerm(useDebouncedValue(text));
  const query = useAppQuery({
    queryKey: ['omnisearch', term],
    queryFn: () => queryOmnisearch(term),
    enabled: term.length > 0,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
  const results = limitResults(query.data);
  const showResults = searchTerm(text).length > 0 && term.length > 0;

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top + 8 }}>
      <View className="flex-row items-center px-4">
        <View className="flex-1">
          <SearchField
            label="Search everything"
            placeholder="Emcees, battles, events, verses…"
            value={text}
            onChangeText={setText}
            autoFocus
          />
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.back()} className="ml-3 py-2">
          <Text className="text-sm font-bold uppercase text-accent">Cancel</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerClassName="px-4 pb-16" keyboardShouldPersistTaps="handled">
        {!showResults ? null : query.isPending ? (
          <Loading />
        ) : query.isError ? (
          <View className="mt-6">
            <EmptyState title="Search unavailable" hint="Check your connection and try again." />
          </View>
        ) : !hasAnyResult(results) ? (
          <View className="mt-6">
            <EmptyState
              title={`No matches for “${term}”`}
              hint="Try an emcee alias, a league name, or a phrase from a verse."
            />
          </View>
        ) : (
          <View testID="search-results">
            {results.emcees.length > 0 ? (
              <Group label="Emcees">
                {results.emcees.map((hit) => (
                  <Result key={hit._id} title={hit.alias} href={emceePath(hit)} />
                ))}
              </Group>
            ) : null}
            {results.battles.length > 0 ? (
              <Group label="Battles">
                {results.battles.map((hit) => (
                  <Result
                    key={hit._id}
                    title={hit.name}
                    detail={[hit.leagueName, hit.eventName].filter(Boolean).join(' · ')}
                    href={battlePath(hit)}
                  />
                ))}
              </Group>
            ) : null}
            {results.events.length > 0 ? (
              <Group label="Events">
                {results.events.map((hit) => (
                  <Result
                    key={hit._id}
                    title={hit.name}
                    detail={[hit.leagueName, formatShortDate(hit.date)].filter(Boolean).join(' · ')}
                    href={eventPath(hit)}
                  />
                ))}
              </Group>
            ) : null}
            {results.verses.length > 0 ? (
              <Group label="Verses">
                {results.verses.map((hit) => (
                  <Result
                    key={hit._id}
                    title={hit.text}
                    detail={`${hit.speaker} · ${hit.battleName} · ${formatTimestamp(hit.timestamp)}`}
                    href={verseHref(hit)}
                  />
                ))}
              </Group>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
