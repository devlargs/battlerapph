import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '#/theme/theme';

export function SearchButton() {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Search"
      hitSlop={12}
      onPress={() => router.push('/search')}
      className="px-3"
    >
      <Ionicons name="search" size={22} color={colors.fg} />
    </Pressable>
  );
}
