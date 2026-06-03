export type VerseTechnique =
  | 'multi'
  | 'internal-rhyme'
  | 'anagram'
  | 'palindrome'
  | 'wordplay'
  | 'double-entendre'
  | 'scheme'
  | 'alliteration'
  | 'punchline';

export type EditableVerseGroup = {
  id: string;
  roundNumber: number;
  speaker: string;
  startLineId: number;
  endLineId: number;
  label: string;
  explanation: string;
  techniques: VerseTechnique[];
};

export const TECHNIQUE_OPTIONS: { value: VerseTechnique; label: string }[] = [
  { value: 'multi', label: 'Multi' },
  { value: 'internal-rhyme', label: 'Internal rhyme' },
  { value: 'anagram', label: 'Anagram' },
  { value: 'palindrome', label: 'Palindrome' },
  { value: 'wordplay', label: 'Wordplay' },
  { value: 'double-entendre', label: 'Double entendre' },
  { value: 'scheme', label: 'Scheme' },
  { value: 'alliteration', label: 'Alliteration' },
  { value: 'punchline', label: 'Punchline' },
];

export function mapApiVerseGroups(
  verseGroups:
    | Array<{
        id: string;
        roundNumber: number;
        speaker: string;
        startLineId: number;
        endLineId: number;
        label?: string | null;
        explanation?: string | null;
        techniques?: string[] | null;
      }>
    | null
    | undefined,
): EditableVerseGroup[] {
  return (verseGroups ?? []).map((group) => ({
    id: group.id,
    roundNumber: group.roundNumber,
    speaker: group.speaker,
    startLineId: group.startLineId,
    endLineId: group.endLineId,
    label: group.label ?? '',
    explanation: group.explanation ?? '',
    techniques: (group.techniques ?? []).filter(Boolean) as VerseTechnique[],
  }));
}

export function toVerseGroupInput(groups: EditableVerseGroup[]) {
  return groups.map((group) => ({
    id: group.id.trim(),
    roundNumber: group.roundNumber,
    speaker: group.speaker.trim(),
    startLineId: group.startLineId,
    endLineId: group.endLineId,
    label: group.label.trim() || null,
    explanation: group.explanation.trim() || null,
    techniques: group.techniques,
  }));
}

export function createVerseGroupId(): string {
  return crypto.randomUUID();
}

export function createEmptyVerseGroup(
  speaker = '',
  roundNumber = 1,
): EditableVerseGroup {
  return {
    id: createVerseGroupId(),
    roundNumber,
    speaker,
    startLineId: 0,
    endLineId: 0,
    label: '',
    explanation: '',
    techniques: [],
  };
}
