import type { ReactNode } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { formatShortDate, formatViewCount, initials, youtubeThumbnailUrl } from '@battlerapph/utils';
import type { BattleHit, EmceeHit, EventHit } from '@battlerapph/data';

export function go(href: string) {
  router.push(href as never);
}

export function Tappable({
  href,
  label,
  children,
  className = '',
}: {
  href: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => go(href)}
      className={`active:opacity-70 ${className}`}
    >
      {children}
    </Pressable>
  );
}

export function Avatar({ uri, name, size = 48 }: { uri?: string | null; name: string; size?: number }) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size }}
        className="bg-surface-3"
        accessibilityIgnoresInvertColors
      />
    );
  }
  return (
    <View style={{ width: size, height: size }} className="items-center justify-center bg-surface-3">
      <Text className="font-bold text-fg-muted">{initials(name)}</Text>
    </View>
  );
}

export function Thumbnail({ youtubeId }: { youtubeId?: string | null }) {
  const uri = youtubeThumbnailUrl(youtubeId);
  return (
    <View className="aspect-video w-full bg-surface-3">
      {uri ? <Image source={{ uri }} className="h-full w-full" resizeMode="cover" /> : null}
    </View>
  );
}

export function matchupOf(names: string[], fallback: string): string {
  return names.length === 2 ? `${names[0]} vs ${names[1]}` : fallback;
}

export function BattleCard({ battle }: { battle: BattleHit }) {
  const title = matchupOf(battle.emceeAliases ?? [], battle.name);
  return (
    <Tappable href={`/battles/${battle.slug ?? battle._id}`} label={title} className="border border-line bg-surface">
      <Thumbnail youtubeId={battle.youtubeId} />
      <View className="p-3">
        <Text className="text-[11px] font-bold uppercase tracking-widest text-accent" numberOfLines={1}>
          {[battle.leagueName, battle.eventName].filter(Boolean).join(' · ')}
        </Text>
        <Text className="mt-1 text-lg font-black uppercase text-fg" numberOfLines={2}>
          {title}
        </Text>
        <Text className="mt-1 text-xs text-fg-subtle">{formatViewCount(battle.youtubeViews)} views</Text>
      </View>
    </Tappable>
  );
}

export function EmceeRow({ emcee }: { emcee: EmceeHit }) {
  const fullName = [emcee.firstName, emcee.lastName].filter(Boolean).join(' ');
  return (
    <Tappable href={`/emcees/${emcee.slug ?? emcee._id}`} label={emcee.alias} className="flex-row items-center border border-line bg-surface p-3">
      <Avatar uri={emcee.imageSource} name={emcee.alias} />
      <View className="ml-3 flex-1">
        <Text className="text-lg font-black uppercase text-fg" numberOfLines={1}>
          {emcee.alias}
        </Text>
        {fullName ? <Text className="text-sm text-fg-muted">{fullName}</Text> : null}
      </View>
    </Tappable>
  );
}

export function EventRow({
  event,
}: {
  event: Pick<EventHit, '_id' | 'name' | 'slug' | 'date' | 'leagueName' | 'imageSource'>;
}) {
  return (
    <Tappable href={`/events/${event.slug ?? event._id}`} label={event.name} className="flex-row items-center border border-line bg-surface p-3">
      <Avatar uri={event.imageSource} name={event.name} size={56} />
      <View className="ml-3 flex-1">
        {event.leagueName ? (
          <Text className="text-[11px] font-bold uppercase tracking-widest text-accent">{event.leagueName}</Text>
        ) : null}
        <Text className="text-base font-black uppercase text-fg" numberOfLines={2}>
          {event.name}
        </Text>
        {event.date ? <Text className="text-xs text-fg-subtle">{formatShortDate(event.date)}</Text> : null}
      </View>
    </Tappable>
  );
}
