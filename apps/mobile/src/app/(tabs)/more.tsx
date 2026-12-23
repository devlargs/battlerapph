import { Linking, Pressable, ScrollView, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { shareUrl } from '#/lib/links';
import { MORE_ITEMS } from '#/lib/more';
import { useTheme } from '#/theme/theme';


export default function MoreScreen() {
  const { colors } = useTheme();
  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="py-2">
      {MORE_ITEMS.map((item) => (
        <Pressable
          key={item.label}
          accessibilityRole="link"
          accessibilityLabel={item.label}
          onPress={() =>
            'web' in item ? void Linking.openURL(shareUrl(item.web)) : router.push(item.href as never)
          }
          className="flex-row items-center justify-between border-b border-line px-5 py-4 active:bg-surface"
        >
          <Text className="text-base font-bold uppercase tracking-wider text-fg">{item.label}</Text>
          <Ionicons name={'web' in item ? 'open-outline' : 'chevron-forward'} size={18} color={colors['fg-subtle']} />
        </Pressable>
      ))}
    </ScrollView>
  );
}
