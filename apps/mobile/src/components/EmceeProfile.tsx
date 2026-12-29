import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import {
  emceeBattleOpponents,
  emceeBattleOutcome,
  formatOpponentAliases,
  formatEmceeLocation,
  resolveEmceeImage,
  type EmceeBattle,
  type EmceeBattleOutcome,
  type EmceeDetail,
} from '@battlerapph/data';
import { formatShortDate } from '@battlerapph/utils';
import { Avatar, Tappable } from './cards';
import { InAppBrowser, type BrowserPage } from './InAppBrowser';
import { ShareButton } from './ShareButton';
import { Button, Chip, EmptyState, Label, Loading, SectionTitle } from './ui';
import {
  ALL_LEAGUES,
  battleLeague,
  emceeCareerStats,
  emceeLeagues,
  filterAndSortEmceeBattles,
  type EmceeBattleSort,
} from '#/lib/emcee-battles';

const SOCIALS = [
  { key: 'twitter', label: 'Twitter' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
] as const;

const OUTCOME_STYLE: Record<EmceeBattleOutcome, { label: string; title: string; bar: string; badge: string; text: string }> = {
  won: { label: 'W', title: 'Won', bar: 'bg-success', badge: 'bg-success-soft', text: 'text-success' },
  lost: { label: 'L', title: 'Lost', bar: 'bg-destructive', badge: 'bg-destructive-soft', text: 'text-destructive' },
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View className="w-1/2 border-b border-line py-3 pr-2">
      <Text className="text-2xl font-black text-fg">{value}</Text>
      <Label className="mt-1">{label}</Label>
    </View>
  );
}

export function EmceeProfile({
  emcee,
  battles,
  battlesLoading,
}: {
  emcee: EmceeDetail;
  battles: EmceeBattle[];
  battlesLoading: boolean;
}) {
  const [league, setLeague] = useState(ALL_LEAGUES);
  const [sort, setSort] = useState<EmceeBattleSort>('recent');
  const leagues = emceeLeagues(battles);
  const visible = filterAndSortEmceeBattles(battles, league, sort);
  const stats = emceeCareerStats(battles);
  const [browserPage, setBrowserPage] = useState<BrowserPage | null>(null);
  const fullName = [emcee.firstName, emcee.lastName].filter(Boolean).join(' ');
  const place = formatEmceeLocation(emcee.hometown);
  const bio = emcee.longDescription ?? emcee.shortDescription ?? '';
  const socials = SOCIALS.filter((social) => Boolean(emcee[social.key]));
  const path = `/emcees/${emcee.slug ?? emcee._id}`;

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="px-4 pb-12 pt-4">
      <Stack.Screen
        options={{ title: emcee.alias, headerRight: () => <ShareButton title={emcee.alias} path={path} /> }}
      />
      <View className="flex-row">
        <Avatar uri={resolveEmceeImage(emcee)} name={emcee.alias} size={112} />
        <View className="ml-4 flex-1 justify-end">
          <Text className="text-3xl font-black uppercase text-fg">{emcee.alias}</Text>
          {fullName ? <Text className="mt-1 text-sm text-fg-muted">{fullName}</Text> : null}
          {place ? <Text className="mt-1 text-sm text-fg-muted">{place}</Text> : null}
        </View>
      </View>
      {bio ? <Text className="mt-4 border-t border-line pt-4 text-sm leading-5 text-fg-muted">{bio}</Text> : null}
      {socials.length > 0 ? (
        <View className="mt-4 flex-row flex-wrap gap-2">
          {socials.map((social) => (
            <Button
              key={social.key}
              label={social.label}
              onPress={() => setBrowserPage({ url: emcee[social.key] as string, title: emcee.alias })}
            />
          ))}
          <InAppBrowser page={browserPage} onClose={() => setBrowserPage(null)} />
        </View>
      ) : null}

      <View className="mt-6 flex-row flex-wrap">
        <Stat label="Record" value={`${emcee.wins}–${emcee.losses}`} />
        <Stat label="Win rate" value={`${emcee.winRate}%`} />
        <Stat label="Battles" value={stats.battles.toLocaleString()} />
        <Stat label="Total views" value={stats.totalViews.toLocaleString()} />
        <Stat label="Avg / battle" value={stats.averageViews.toLocaleString()} />
      </View>

      <SectionTitle title="Battle history" />
      {battles.length > 0 ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Chip label="All leagues" selected={league === ALL_LEAGUES} onPress={() => setLeague(ALL_LEAGUES)} />
            {leagues.map((name) => (
              <Chip key={name} label={name} selected={league === name} onPress={() => setLeague(name)} />
            ))}
          </ScrollView>
          <View className="mb-3 mt-2 flex-row">
            <Chip label="Most recent" selected={sort === 'recent'} onPress={() => setSort('recent')} />
            <Chip label="Most viewed" selected={sort === 'highest_viewed'} onPress={() => setSort('highest_viewed')} />
          </View>
        </>
      ) : null}
      {battlesLoading ? (
        <Loading />
      ) : visible.length === 0 ? (
        <EmptyState
          title={battles.length === 0 ? 'No battles logged yet' : 'No battles in that league'}
          action={
            battles.length > 0 ? <Button label="All leagues" onPress={() => setLeague(ALL_LEAGUES)} /> : undefined
          }
        />
      ) : (
        visible.map((battle) => {
          const opponents = emceeBattleOpponents(battle, emcee._id);
          const opponent = opponents?.[0] ?? null;
          const title = opponents ? `vs ${formatOpponentAliases(opponents) || 'Unknown'}` : battle.name;
          const outcome = emceeBattleOutcome(battle, emcee._id);
          const style = outcome ? OUTCOME_STYLE[outcome] : null;
          return (
            <Tappable
              key={battle._id}
              href={`/battles/${battle.slug ?? battle._id}`}
              label={`${style ? `${style.title}, ` : ''}${title}`}
              className="flex-row items-center border-b border-line py-3 pl-3"
            >
              {style ? <View className={`absolute bottom-2 left-0 top-2 w-[3px] ${style.bar}`} /> : null}
              {style ? (
                <View className={`mr-2 h-5 w-5 items-center justify-center ${style.badge}`}>
                  <Text className={`text-[11px] font-bold ${style.text}`}>{style.label}</Text>
                </View>
              ) : null}
              <Avatar uri={opponent ? resolveEmceeImage(opponent) : null} name={opponent?.alias ?? '?'} size={44} />
              <View className="ml-3 flex-1">
                <Text className="text-base font-black uppercase text-fg" numberOfLines={1}>
                  {opponents ? <Text className="text-fg-subtle">vs </Text> : null}
                  {opponents ? formatOpponentAliases(opponents) || 'Unknown' : battle.name}
                </Text>
                <Text className="text-[11px] uppercase text-fg-subtle" numberOfLines={1}>
                  {battleLeague(battle)} · {battle.event.name}
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-sm text-fg-muted">{(battle.youtubeViews ?? 0).toLocaleString()}</Text>
                <Text className="text-[11px] text-fg-subtle">{formatShortDate(battle.event.date)}</Text>
              </View>
            </Tappable>
          );
        })
      )}

      {emcee.accolades.length > 0 ? (
        <>
          <SectionTitle title="Accolades" />
          {emcee.accolades.map((accolade) => (
            <Text key={accolade} className="border-b border-line py-2.5 text-sm text-fg">
              {accolade}
            </Text>
          ))}
        </>
      ) : null}

      <SectionTitle title="Leagues" />
      {leagues.length === 0 ? (
        <Text className="text-xs text-fg-muted">No league appearances recorded yet.</Text>
      ) : (
        leagues.map((name) => (
          <Pressable key={name} onPress={() => setLeague(name)} className="flex-row justify-between border-b border-line py-2.5">
            <Text className="text-sm text-fg">{name}</Text>
            <Text className="text-xs text-fg-subtle">{battles.filter((b) => battleLeague(b) === name).length}</Text>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}
