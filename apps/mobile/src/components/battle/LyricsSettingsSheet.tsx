import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import type { McFilter } from '@battlerapph/data';
import { BottomSheet } from '#/components/BottomSheet';
import { Chip, Label } from '#/components/ui';
import {
  LYRICS_SIZE_STEP,
  MAX_LYRICS_SIZE,
  MIN_LYRICS_SIZE,
  type LyricsSettings,
} from '#/lib/lyrics-settings';
import { useTheme } from '#/theme/theme';

function StepButton({ label, disabled, onPress }: { label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === '−' ? 'Smaller text' : 'Larger text'}
      disabled={disabled}
      onPress={onPress}
      className={`h-10 w-10 items-center justify-center border border-line-strong ${disabled ? 'opacity-40' : ''}`}
    >
      <Text className="text-xl font-bold text-fg">{label}</Text>
    </Pressable>
  );
}

export function LyricsSettingsSheet({
  visible,
  onClose,
  settings,
  artists,
  hasRhymeTags,
  onChange,
}: {
  visible: boolean;
  onClose: () => void;
  settings: LyricsSettings;
  artists: string[];
  hasRhymeTags: boolean;
  onChange: <K extends keyof LyricsSettings>(key: K, value: LyricsSettings[K]) => void;
}) {
  const { colors } = useTheme();
  const filters: { value: McFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    ...artists.map((name, index) => ({ value: index as McFilter, label: name })),
  ];

  return (
    <BottomSheet visible={visible} title="Lyrics settings" onClose={onClose}>
      <Label>View</Label>
      <View className="mb-5 mt-2 flex-row">
        <Chip label="Synced" selected={settings.viewMode === 'synced'} onPress={() => onChange('viewMode', 'synced')} />
        <Chip label="Plain" selected={settings.viewMode === 'plain'} onPress={() => onChange('viewMode', 'plain')} />
      </View>

      <Label>Emcee</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5 mt-2">
        {filters.map((option) => (
          <Chip
            key={String(option.value)}
            label={option.label}
            selected={settings.mcFilter === option.value}
            onPress={() => onChange('mcFilter', option.value)}
          />
        ))}
      </ScrollView>

      <Label>Rhyme highlights</Label>
      {hasRhymeTags ? (
        <View className="mb-5 mt-2 flex-row items-center justify-between">
          <Text className="text-sm text-fg">Show rhyme colours</Text>
          <Switch
            accessibilityLabel="Rhyme highlights"
            value={settings.showRhymeHighlights}
            onValueChange={(value) => onChange('showRhymeHighlights', value)}
            trackColor={{ true: colors.accent, false: colors['surface-3'] }}
          />
        </View>
      ) : (
        <Text className="mb-5 mt-2 text-sm text-fg-muted">No rhyme tags on this battle yet.</Text>
      )}

      <Label>Text size</Label>
      <View className="mt-2 flex-row items-center gap-4">
        <StepButton
          label="−"
          disabled={settings.fontScale <= MIN_LYRICS_SIZE}
          onPress={() => onChange('fontScale', settings.fontScale - LYRICS_SIZE_STEP)}
        />
        <Text testID="text-size" className="w-16 text-center text-base font-bold text-fg">
          {settings.fontScale}%
        </Text>
        <StepButton
          label="+"
          disabled={settings.fontScale >= MAX_LYRICS_SIZE}
          onPress={() => onChange('fontScale', settings.fontScale + LYRICS_SIZE_STEP)}
        />
      </View>
    </BottomSheet>
  );
}
