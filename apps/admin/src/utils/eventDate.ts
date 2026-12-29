const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const DAY = '\\d{1,2}(?:st|nd|rd|th)?';
export const MONTH_FIRST = `${MONTH}\\s+${DAY},?\\s+\\d{4}`;
export const DAY_FIRST = `${DAY}\\s+${MONTH},?\\s+\\d{4}`;
export const ISO = '\\d{4}-\\d{1,2}-\\d{1,2}';

const WHOLE_DATE = new RegExp(`^(?:${MONTH_FIRST}|${DAY_FIRST}|${ISO})$`, 'i');

/** "Dec 14, 2024", "14 Dec 2024" or "2024-12-14" as "YYYY-MM-DD"; null when it is not a real date. */
export function parseEventDate(text: string): string | null {
  const value = text.trim();
  if (!WHOLE_DATE.test(value)) {
    return null;
  }
  const numbers = value.match(/\d+/g)!.map(Number);
  const monthName = value
    .match(/[a-z]{3,}/i)?.[0]
    .slice(0, 3)
    .toLowerCase();
  const [year, month, day] = monthName
    ? [numbers[1], MONTHS.indexOf(monthName) + 1, numbers[0]]
    : numbers;
  const date = new Date(Date.UTC(year, month - 1, day));
  const isReal = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isReal ? date.toISOString().slice(0, 10) : null;
}

const DATES_IN_TEXT = new RegExp(
  `(?<![\\w-])(?:${MONTH_FIRST}|${DAY_FIRST}|${ISO})(?![\\w-])`,
  'gi'
);
// "June 26 - June 27, 2022", "26 & 27 June 2022": the date found is only the end of a range.
const RANGE_BEFORE = /\d(?:st|nd|rd|th)?\s*(?:[-–—&/]|to|and|or)\s*$/i;

/**
 * The date a fan's event correction asks for ("Date: June 26, 2022"), as
 * "YYYY-MM-DD". Null when it is about another fact, or does not give one clear date.
 */
export function correctedEventDate(content: string): string | null {
  const text = content.match(/^\s*Date:([\s\S]*)$/)?.[1];
  if (!text) {
    return null;
  }
  const matches = [...text.matchAll(DATES_IN_TEXT)];
  const dates = new Set(matches.map(([date]) => parseEventDate(date)));
  const hasRange = matches.some(({ index }) => RANGE_BEFORE.test(text.slice(0, index)));
  return dates.size === 1 && !hasRange ? [...dates][0] : null;
}
