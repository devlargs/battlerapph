import { memo } from 'react';
import { Pressable, Text, View, type HostInstance } from 'react-native';
import type {
  LyricLine,
  ReferenceDisplayContext,
  RhymeSyllable,
  VerseReference,
} from '@battlerapph/data';
import { formatTimestamp } from '@battlerapph/utils';
import { lineFontSize } from '#/lib/lyrics-settings';
import { annotationSummary } from './AnnotationsSheet';
import { ReferenceChips } from './ReferenceChips';
import { RhymeText } from './RhymeText';

export type LineRowProps = {
  line: LyricLine;
  index: number;
  distance: number;
  fontScale: number;
  syllables?: RhymeSyllable[];
  showRhymes: boolean;
  lineReferences: VerseReference[];
  highlightReferences: VerseReference[];
  context: ReferenceDisplayContext;
  annotationCount: number;
  registerRef: (index: number, view: HostInstance | null) => void;
  onSeek: (line: LyricLine) => void;
  onOpenAnnotations: (line: LyricLine) => void;
};

function LyricLineRowView(props: LineRowProps) {
  const { line, distance } = props;
  const isActive = distance === 0;
  return (
    <View ref={(view) => props.registerRef(props.index, view)} collapsable={false} className="py-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${formatTimestamp(line.timestamp)} ${line.text}`}
        accessibilityState={{ selected: isActive }}
        testID={`line-${line.id}`}
        onPress={() => props.onSeek(line)}
        style={{ opacity: isActive ? 1 : Math.max(0.35, 1 - distance * 0.14) }}
      >
        <Text className={`mb-1 font-mono text-xs ${isActive ? 'text-accent' : 'text-fg-subtle'}`}>
          {formatTimestamp(line.timestamp)}
        </Text>
        <Text
          className={`text-fg ${isActive ? 'font-bold' : 'font-medium'}`}
          style={{ fontSize: lineFontSize(distance, isActive, props.fontScale), lineHeight: lineFontSize(distance, isActive, props.fontScale) * 1.3 }}
        >
          <RhymeText text={line.text} syllables={props.syllables} enabled={props.showRhymes} />
        </Text>
      </Pressable>
      <ReferenceChips references={props.lineReferences} context={props.context} />
      <ReferenceChips references={props.highlightReferences} context={props.context} lineText={line.text} />
      {props.annotationCount > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => props.onOpenAnnotations(line)} className="mt-1 py-1">
          <Text className="text-xs font-medium text-accent">{annotationSummary(props.annotationCount)}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export const LyricLineRow = memo(LyricLineRowView);
