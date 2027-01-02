import { battleRoundName } from '@battlerapph/utils';
import type { VerseGroupName } from '@/api/battles';

/** A group as it is called in any battle's editor: with its battle in front. */
export function nameVerseGroup(group: VerseGroupName): string {
  const name = group.label?.trim() || `${battleRoundName(group.roundNumber)} · ${group.speaker}`;
  return `${group.battleName?.trim() || 'Unknown battle'} · ${name}`;
}

const toWords = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Whether the text has every typed word, in any order: "12-month-bars" finds "12 month bars". */
export function hasEveryWord(text: string, search: string): boolean {
  const searched = toWords(text).join(' ');
  return toWords(search).every((word) => searched.includes(word));
}
