import { ScrollView, Text, View } from 'react-native';
import {
  battleContextLinks,
  battleEmceeGroups,
  eventBattlesQueryOptions,
  leagueEventsHref,
  resolveEmceeImage,
  type BattleDetail,
} from '@battlerapph/data';
import { formatShortDate } from '@battlerapph/utils';
import { Avatar, Tappable, Thumbnail } from '#/components/cards';
import { EmptyState, Label, SectionTitle } from '#/components/ui';
import { useAppQuery } from '#/data/use-app-query';
import { battleHeading } from '#/lib/battle-lyrics';

export function BattleTab({ battle }: { battle: BattleDetail }) {
  const links = battleContextLinks(battle.event);
  const related = useAppQuery(eventBattlesQueryOptions(battle.event._id));
  const others = (related.data ?? []).filter((item) => item._id !== battle._id);
  const groups = battleEmceeGroups(battle);
  const aliasOf = (id: string) => battle.emcees.find((emcee) => emcee._id === id)?.alias;

  return (
    <ScrollView className="flex-1" contentContainerClassName="px-4 pb-16 pt-4">
      <View className="flex-row flex-wrap items-center gap-x-2">
        {battle.event.league ? (
          <Tappable href={leagueEventsHref(battle.event.league._id)} label={battle.event.league.name}>
            <Label className="text-accent">{battle.event.league.name}</Label>
          </Tappable>
        ) : null}
        <Tappable href={`/events/${links.eventHandle}`} label={battle.event.name}>
          <Label>{battle.event.name}</Label>
        </Tappable>
        <Label>{formatShortDate(battle.event.date)}</Label>
      </View>
      <Text className="mt-3 text-3xl font-black uppercase text-fg">{battleHeading(battle)}</Text>

      <SectionTitle title="Emcees" />
      {groups.map((group) => (
        <View key={group.emcees[0]?._id} className="mb-3 gap-1">
          {group.emcees.map((emcee) => (
            <Tappable
              key={emcee._id}
              href={`/emcees/${emcee.slug ?? emcee._id}`}
              label={emcee.alias}
              className="flex-row border border-line bg-surface p-3"
            >
              <Avatar uri={resolveEmceeImage(emcee)} name={emcee.alias} size={64} />
              <View className="ml-3 flex-1">
                <Text className="text-lg font-black uppercase text-fg">{emcee.alias}</Text>
                {group.record ? (
                  <Text className="text-xs text-fg-subtle">
                    {group.record.label} {group.record.wins}–{group.record.losses}
                  </Text>
                ) : null}
                {emcee.shortDescription ? (
                  <Text className="mt-1 text-sm text-fg-muted" numberOfLines={3}>
                    {emcee.shortDescription}
                  </Text>
                ) : null}
              </View>
            </Tappable>
          ))}
        </View>
      ))}

      <SectionTitle title={`Judges (${battle.judging?.length ?? 0})`} />
      {battle.judging && battle.judging.length > 0 ? (
        battle.judging.map((entry, index) => {
          const voted = entry.votedFor.map(aliasOf).filter(Boolean).join(', ');
          return (
            <View key={`${entry.judge.id}-${index}`} className="border-b border-line py-3">
              <View className="flex-row items-baseline justify-between">
                <Text className="text-sm font-semibold text-fg">
                  <Text className="text-fg-subtle">{String(index + 1).padStart(2, '0')} </Text>
                  {entry.judge.alias}
                </Text>
                {voted ? (
                  <Text className="border border-accent-line bg-accent-soft px-2 py-0.5 text-[11px] font-bold uppercase text-accent">
                    {voted}
                  </Text>
                ) : null}
              </View>
              {entry.content ? (
                <Text className="mt-2 border-l-2 border-line pl-3 text-sm text-fg-muted">{entry.content}</Text>
              ) : null}
            </View>
          );
        })
      ) : (
        <EmptyState
          title="No official decision recorded"
          hint="Judge scorecards appear here once they are added to the archive."
        />
      )}

      {others.length > 0 ? (
        <>
          <SectionTitle title={`More from ${battle.event.name}`} />
          {others.map((item) => (
            <Tappable
              key={item._id}
              href={`/battles/${item.slug ?? item._id}`}
              label={item.name}
              className="flex-row items-center border-b border-line py-2.5"
            >
              <View className="w-24">
                <Thumbnail youtubeId={item.youtubeId} />
              </View>
              <Text className="ml-3 flex-1 text-sm text-fg" numberOfLines={2}>
                {item.name}
              </Text>
            </Tappable>
          ))}
        </>
      ) : null}
    </ScrollView>
  );
}
