import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { ReferenceDisplayContext, VerseGroup, VerseReference } from '@battlerapph/data';
import { TECHNIQUE_LABELS } from '#/lib/battle-lyrics';
import { ReferenceChips } from './ReferenceChips';

export function VerseGroupCard({
  group,
  isActive,
  references,
  context,
  children,
}: {
  group: VerseGroup;
  isActive: boolean;
  references: VerseReference[];
  context: ReferenceDisplayContext;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(isActive);
  const [wasActive, setWasActive] = useState(isActive);
  const hasExplanation = Boolean(group.explanation?.trim());

  if (isActive !== wasActive) {
    setWasActive(isActive);
    if (isActive) setExpanded(true);
  }

  return (
    <View
      accessibilityLabel={group.label ?? 'Verse group'}
      className={`my-2 border border-l-4 border-line-strong px-3 py-3 ${isActive ? 'bg-surface-2' : ''}`}
    >
      {children}
      {group.techniques?.length ? (
        <View className="mt-3 flex-row flex-wrap gap-1.5">
          {group.techniques.map((technique) => (
            <Text key={technique} className="bg-surface-3 px-2.5 py-1 text-[11px] font-semibold uppercase text-fg-muted">
              {TECHNIQUE_LABELS[technique] ?? technique}
            </Text>
          ))}
        </View>
      ) : null}
      {group.label || hasExplanation ? (
        <View className="mt-3 flex-row items-center justify-between">
          <Text className="flex-1 text-base font-semibold text-fg">{group.label ?? ''}</Text>
          {hasExplanation ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setExpanded((current) => !current)}
              className="px-2.5 py-1.5"
            >
              <Text className="text-sm font-medium text-fg-muted">{expanded ? 'Hide' : 'Explain'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {hasExplanation && expanded ? (
        <Text className="mt-2 text-base leading-6 text-fg-muted">{group.explanation}</Text>
      ) : null}
      <ReferenceChips references={references} context={context} />
    </View>
  );
}
