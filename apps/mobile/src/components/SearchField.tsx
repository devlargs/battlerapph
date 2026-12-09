import { Pressable, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '#/theme/theme';

export function SearchField({
  value,
  onChangeText,
  placeholder,
  autoFocus,
  label,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  autoFocus?: boolean;
  label: string;
}) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center border border-line bg-surface px-3">
      <Ionicons name="search" size={16} color={colors['fg-subtle']} />
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors['fg-subtle']}
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        className="ml-2 flex-1 py-2.5 text-base text-fg"
      />
      {value ? (
        <Pressable accessibilityLabel="Clear search" hitSlop={10} onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={18} color={colors['fg-subtle']} />
        </Pressable>
      ) : null}
    </View>
  );
}
