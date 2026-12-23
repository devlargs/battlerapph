import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from 'react-native';
import { useTheme } from '#/theme/theme';

export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <Text className={`text-[11px] font-bold uppercase tracking-widest text-fg-subtle ${className}`}>
      {children}
    </Text>
  );
}

export function Heading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <Text className={`text-3xl font-black uppercase text-fg ${className}`}>{children}</Text>;
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View className="mb-3 mt-8 flex-row items-end justify-between border-b border-line pb-2">
      <Text className="text-xl font-black uppercase text-fg">{title}</Text>
      {action}
    </View>
  );
}

export function Button({
  label,
  variant = 'outline',
  ...props
}: PressableProps & { label: string; variant?: 'solid' | 'outline' }) {
  const solid = variant === 'solid';
  return (
    <Pressable
      accessibilityRole="button"
      className={`items-center justify-center px-4 py-3 ${solid ? 'bg-accent' : 'border border-line-strong'}`}
      {...props}
    >
      <Text
        className={`text-xs font-bold uppercase tracking-widest ${solid ? 'text-accent-fg' : 'text-fg'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`mr-2 border px-3 py-1.5 ${selected ? 'border-accent bg-accent' : 'border-line'}`}
    >
      <Text
        className={`text-[11px] font-bold uppercase tracking-wider ${selected ? 'text-accent-fg' : 'text-fg-muted'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Loading() {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center py-16" testID="loading">
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <View className="items-start border border-dashed border-line-strong p-6">
      <Text className="text-lg font-bold text-fg">{title}</Text>
      {hint ? <Text className="mt-2 text-sm text-fg-muted">{hint}</Text> : null}
      {action ? <View className="mt-4">{action}</View> : null}
    </View>
  );
}
