import { Text, View } from 'react-native';
import type { LineAnnotation, LyricLine } from '@battlerapph/data';
import { formatTimestamp } from '@battlerapph/utils';
import { BottomSheet } from '#/components/BottomSheet';
import { Label } from '#/components/ui';

export function annotationSummary(count: number): string {
  return count === 1 ? '1 annotation for this line' : `${count} annotations for this line`;
}

export function AnnotationsSheet({
  line,
  annotations,
  onClose,
}: {
  line: LyricLine | null;
  annotations: LineAnnotation[];
  onClose: () => void;
}) {
  return (
    <BottomSheet visible={line !== null} title="Annotations" onClose={onClose}>
      {line ? (
        <>
          <Label>{formatTimestamp(line.timestamp)}</Label>
          <Text className="mt-1 text-base font-semibold text-fg">{line.text}</Text>
          {annotations.map((annotation) => (
            <View key={annotation.id} className="mt-4 border-l-2 border-accent pl-3">
              <Text className="text-sm font-semibold text-accent">
                “{line.text.slice(annotation.start, annotation.end)}”
              </Text>
              <Text className="mt-1 text-sm leading-5 text-fg">{annotation.body}</Text>
              {annotation.author ? (
                <Text className="mt-1 text-xs text-fg-subtle">{annotation.author}</Text>
              ) : null}
            </View>
          ))}
        </>
      ) : null}
    </BottomSheet>
  );
}
