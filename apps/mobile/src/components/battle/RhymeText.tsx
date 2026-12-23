import { Text } from 'react-native';
import { buildRhymeHighlightSegments, type RhymeSyllable } from '@battlerapph/data';
import { rhymeColor } from '#/lib/battle-lyrics';
import { useTheme } from '#/theme/theme';

export function RhymeText({
  text,
  syllables,
  enabled,
}: {
  text: string;
  syllables?: RhymeSyllable[];
  enabled: boolean;
}) {
  const { colors } = useTheme();
  if (!enabled || !syllables?.length) return <>{text}</>;
  return (
    <>
      {buildRhymeHighlightSegments(text, syllables).map((segment, index) =>
        segment.type === 'plain' ? (
          <Text key={index}>{segment.text}</Text>
        ) : (
          <Text key={index} style={{ color: rhymeColor(segment.color, colors) }}>
            {segment.text}
          </Text>
        )
      )}
    </>
  );
}
