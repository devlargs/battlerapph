import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function BottomSheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" className="flex-1 bg-overlay" onPress={onClose} />
      <View className="max-h-[75%] border-t border-line-strong bg-surface" style={{ paddingBottom: insets.bottom + 12 }}>
        <View className="flex-row items-center justify-between border-b border-line px-5 py-4">
          <Text className="text-lg font-black uppercase text-fg">{title}</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={10}>
            <Text className="text-sm font-bold uppercase text-accent">Done</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerClassName="px-5 py-4">{children}</ScrollView>
      </View>
    </Modal>
  );
}
