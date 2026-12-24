import { Linking, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  formatReferenceChipLabel,
  isExternalReferenceHref,
  leagueEventsHref,
  resolveReferenceHref,
  type ReferenceDisplayContext,
  type VerseReference,
} from '@battlerapph/data';

export function openReference(href: string) {
  if (isExternalReferenceHref(href)) {
    void Linking.openURL(href);
    return;
  }
  router.push(href as never);
}

export function ReferenceChips({
  references,
  context,
  lineText,
}: {
  references: VerseReference[];
  context: ReferenceDisplayContext;
  lineText?: string;
}) {
  if (references.length === 0) return null;
  return (
    <View className="mt-1 flex-row flex-wrap gap-1.5">
      {references.map((reference) => {
        const label = formatReferenceChipLabel(reference, context, lineText);
        const href = resolveReferenceHref(reference, context, leagueEventsHref);
        const chip = (
          <Text
            className={`px-2.5 py-1 text-xs font-semibold ${href ? 'bg-accent-soft text-accent underline' : 'bg-surface-3 text-fg-muted'}`}
            numberOfLines={2}
          >
            {label}
          </Text>
        );
        return href ? (
          <Pressable
            key={reference.id}
            accessibilityRole="link"
            accessibilityLabel={label}
            onPress={() => openReference(href)}
          >
            {chip}
          </Pressable>
        ) : (
          <View key={reference.id}>{chip}</View>
        );
      })}
    </View>
  );
}
