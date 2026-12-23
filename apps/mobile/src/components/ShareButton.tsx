import { Pressable, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { shareUrl } from '#/lib/links';
import { useTheme } from '#/theme/theme';

export function shareContent(title: string, path: string) {
  const url = shareUrl(path);
  return { title, message: url, url };
}

export function ShareButton({ title, path }: { title: string; path: string }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Share"
      hitSlop={12}
      className="px-2"
      onPress={() => void Share.share(shareContent(title, path)).catch(() => undefined)}
    >
      <Ionicons name="share-outline" size={22} color={colors.fg} />
    </Pressable>
  );
}
