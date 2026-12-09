import { useEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { FlatList, RefreshControl, Text, View, type FlatListInstance } from 'react-native';
import { useScrollToTop } from 'expo-router';
import { ErrorScreen } from './fallbacks';
import { Loading } from './ui';
import { useTheme } from '#/theme/theme';

export type InfiniteListProps<T> = {
  items: T[];
  total: number;
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  resetKey: string;
  onEndReached: () => void;
  onRefresh: () => void;
  onRetry: () => void;
  keyOf: (item: T) => string;
  renderItem: (item: T) => ReactElement;
  header: ReactNode;
  empty: ReactElement;
  testID?: string;
};

export function InfiniteList<T>(props: InfiniteListProps<T>) {
  const listRef = useRef<FlatListInstance>(null);
  const { colors } = useTheme();
  useScrollToTop(listRef);

  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [props.resetKey]);

  const body = () => {
    if (props.isPending) return <Loading />;
    if (props.isError && props.items.length === 0) return <ErrorScreen onRetry={props.onRetry} />;
    return props.empty;
  };

  return (
    <FlatList
      ref={listRef}
      testID={props.testID}
      className="flex-1 bg-bg"
      contentContainerClassName="px-4 pb-10"
      data={props.isPending ? [] : props.items}
      keyExtractor={props.keyOf}
      renderItem={({ item }) => props.renderItem(item)}
      ItemSeparatorComponent={() => <View className="h-3" />}
      ListHeaderComponent={
        <View className="pb-4 pt-3">
          {props.header}
          <Text className="mt-3 text-[11px] uppercase tracking-widest text-fg-subtle">
            {props.isPending ? '-' : `${props.total.toLocaleString()} result${props.total === 1 ? '' : 's'}`}
          </Text>
        </View>
      }
      ListEmptyComponent={body()}
      ListFooterComponent={props.isFetchingNextPage ? <Loading /> : undefined}
      onEndReachedThreshold={0.5}
      onEndReached={() => {
        if (props.hasNextPage && !props.isFetchingNextPage) props.onEndReached();
      }}
      refreshControl={
        <RefreshControl
          refreshing={props.isRefetching && !props.isFetchingNextPage}
          onRefresh={props.onRefresh}
          tintColor={colors.accent}
        />
      }
      keyboardShouldPersistTaps="handled"
    />
  );
}
