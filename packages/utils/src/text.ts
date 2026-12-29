export type HighlightSegment = {
  text: string;
  match: boolean;
};

export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function stripHtml(value: string): string {
  return collapseWhitespace(
    value
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#0?39;|&apos;/gi, "'")
  );
}

export function truncate(value: string, max: number): string {
  const clean = collapseWhitespace(value);
  if (clean.length <= max) return clean;

  const slice = clean.slice(0, max - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,;:.\-\s]+$/, '')}…`;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightSegments(text: string, query: string): HighlightSegment[] {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter((term) => term.length > 0)
    .map(escapeRegExp);

  if (terms.length === 0 || text.length === 0) {
    return [{ text, match: false }];
  }

  const pattern = new RegExp(`(${terms.join('|')})`, 'gi');
  const segments: HighlightSegment[] = [];
  let lastIndex = 0;

  for (const found of text.matchAll(pattern)) {
    const index = found.index ?? 0;
    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), match: false });
    }
    segments.push({ text: found[0], match: true });
    lastIndex = index + found[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), match: false });
  }

  return segments.length > 0 ? segments : [{ text, match: false }];
}

export function macroCaseToTitle(macroCaseName: string): string {
  return macroCaseName
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((word) => word.charAt(0))
    .join('');
}

export function accountInitials(account: {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}): string {
  const first = (value?: string | null) => Array.from(value?.trim() ?? '')[0] ?? '';
  const fromName = first(account.firstName) + first(account.lastName);
  return (fromName || first(account.email)).toUpperCase();
}

export const USERNAME_RULE = 'Use 3 to 30 letters, digits, dots, dashes or underscores, starting with a letter or digit.';

export function isValidUsername(value: string): boolean {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{2,29}$/.test(value);
}
