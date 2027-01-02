import { useVerseGroupNamesQuery } from '@/api/battles';
import type { EditableVerseReference } from '@/pages/Verses/lib/references';
import { nameVerseGroup } from '@/pages/Verses/lib/verse-group-names';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';

/**
 * Names the verse groups the references point at. Groups of other battles are
 * only loaded when one of the references needs them.
 */
export function useVerseGroupNameOf(
  localGroups: EditableVerseGroup[],
  references: EditableVerseReference[]
): (groupId: string) => string {
  const { data } = useVerseGroupNamesQuery({
    enabled: references.some(
      ({ targetVerseGroupId }) =>
        targetVerseGroupId && !localGroups.some((group) => group.id === targetVerseGroupId)
    ),
  });

  return (groupId) => {
    const localIndex = localGroups.findIndex((group) => group.id === groupId);
    if (localIndex !== -1) {
      return localGroups[localIndex]!.label || `Group ${localIndex + 1}`;
    }
    const group = data?.find(({ id }) => id === groupId);
    return group ? nameVerseGroup(group) : 'Verse group';
  };
}
