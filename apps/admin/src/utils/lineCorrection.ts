import type { VerseLineJson } from '@/types/database';

export interface LineCorrectionContent {
  lineId: number;
  lineUid: string | null;
  original: string;
  suggested: string;
}

/** Content of a `verse` feedback, or null when it is not a line correction. */
export function parseLineCorrection(content: string): LineCorrectionContent | null {
  try {
    const value = JSON.parse(content) as Record<string, unknown>;
    if (
      !value ||
      typeof value.lineId !== 'number' ||
      typeof value.original !== 'string' ||
      typeof value.suggested !== 'string'
    ) {
      return null;
    }
    return {
      lineId: value.lineId,
      lineUid: typeof value.lineUid === 'string' && value.lineUid ? value.lineUid : null,
      original: value.original,
      suggested: value.suggested,
    };
  } catch {
    return null;
  }
}

/** The stored line a correction points at: by uid, or by id when it has none. */
export function findCorrectedLine(
  verses: VerseLineJson[],
  correction: LineCorrectionContent
): VerseLineJson | null {
  return (
    verses.find((line) =>
      correction.lineUid !== null ? line.uid === correction.lineUid : line.id === correction.lineId
    ) ?? null
  );
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** User text is escaped before it is diffed into HTML. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}
