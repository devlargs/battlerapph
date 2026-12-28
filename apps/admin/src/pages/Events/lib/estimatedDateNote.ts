export const ESTIMATED_DATE_NOTE =
  'Event date is an estimate; no publicly available source fully confirms it.';

export const hasEstimatedDateNote = (note: string) => note.includes(ESTIMATED_DATE_NOTE);

/** Adds the sentence on its own line, or takes it out; the rest of the note stays. */
export function setEstimatedDateNote(note: string, isEstimate: boolean): string {
  if (isEstimate === hasEstimatedDateNote(note)) {
    return note;
  }
  const parts = isEstimate ? [note, ESTIMATED_DATE_NOTE] : note.split(ESTIMATED_DATE_NOTE);
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n');
}
