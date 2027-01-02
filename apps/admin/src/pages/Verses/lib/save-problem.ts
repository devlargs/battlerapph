import {
  getMissingTargets,
  isReferenceComplete,
  listMissingTargets,
  REFERENCE_KIND_LABELS,
  type EditableVerseReference,
} from '@/pages/Verses/lib/references';
import type { EditableVerseGroup } from '@/pages/Verses/lib/verse-groups';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

/** Where the editor goes to fix what stops a save. */
export type SaveProblemPlace =
  { lineId: number; opensReferences: boolean } | { verseGroupId: string };

export type SaveProblem = { message: string; place?: SaveProblemPlace };

const toLineName = (lines: EditableVerseLine[], lineId: number | undefined) => {
  const index = lines.findIndex((line) => line.id === lineId);
  return index >= 0 ? `Line ${index + 1}` : 'A deleted line';
};

export function findLineProblem(lines: EditableVerseLine[]): SaveProblem | null {
  const line = lines.find((item) => !item.speaker.trim() || !item.text.trim());
  if (!line) {
    return null;
  }

  const missing = [!line.speaker.trim() && 'speaker', !line.text.trim() && 'text'].filter(Boolean);
  return {
    message: `Every line needs a speaker and text before saving. ${toLineName(lines, line.id)} has no ${missing.join(' and no ')}.`,
    place: { lineId: line.id, opensReferences: false },
  };
}

export function findReferenceProblem(
  references: EditableVerseReference[],
  lines: EditableVerseLine[],
  verseGroups: EditableVerseGroup[]
): SaveProblem | null {
  const unfinished = references.filter((reference) => !isReferenceComplete(reference));
  const [reference] = unfinished;
  if (!reference) {
    return null;
  }

  const missing = listMissingTargets(getMissingTargets(reference));
  const others = unfinished.length - 1;
  const rest =
    others > 0
      ? ` ${others} other reference${others === 1 ? ' is' : 's are'} also unfinished.`
      : '';
  const toMessage = (where: string) =>
    `${where}: the “${REFERENCE_KIND_LABELS[reference.kind]}” reference has no ${missing}. Fill it in or delete it.${rest}`;

  if (reference.scope === 'verse-group') {
    const index = verseGroups.findIndex((group) => group.id === reference.verseGroupId);
    return {
      message: toMessage(`Verse group “${verseGroups[index]?.label || `Group ${index + 1}`}”`),
      place: reference.verseGroupId ? { verseGroupId: reference.verseGroupId } : undefined,
    };
  }

  const text =
    reference.scope === 'highlight'
      ? lines
          .find((line) => line.id === reference.lineId)
          ?.text.slice(reference.start ?? 0, reference.end ?? 0)
      : undefined;
  return {
    message: toMessage(`${toLineName(lines, reference.lineId)}${text ? `, “${text}”` : ''}`),
    place:
      reference.lineId != null
        ? { lineId: reference.lineId, opensReferences: reference.scope === 'line' }
        : undefined,
  };
}
