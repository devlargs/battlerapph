export function formatTimestamp(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

export function formatDuration(seconds?: number | null): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '';
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  if (hours === 0) return formatTimestamp(total);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;
  return `${hours}:${minutes.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
}

const SITE_TIME_ZONE = 'Asia/Manila';

const philippineMonth = new Intl.DateTimeFormat('en-US', {
  timeZone: SITE_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
});

const philippineDay = new Intl.DateTimeFormat('en-US', {
  timeZone: SITE_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const philippineShortDate = new Intl.DateTimeFormat('en-US', {
  timeZone: SITE_TIME_ZONE,
  month: 'short',
  day: '2-digit',
  year: 'numeric',
});

const monthLabel = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'long',
  year: 'numeric',
});

function datePart(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string {
  return parts.find((p) => p.type === type)?.value ?? '';
}

function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function currentMonthYear(now: Date = new Date()): string {
  const parts = philippineMonth.formatToParts(now);
  return `${datePart(parts, 'year')}-${datePart(parts, 'month')}`;
}

export function formatMonthYearLabel(monthYear: string): string {
  const [year, month] = monthYear.split('-');
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
  if (Number.isNaN(date.getTime())) return monthYear;
  return monthLabel.format(date);
}

export function formatShortDate(value: string | number | Date | null | undefined): string {
  const date = toDate(value);
  return date ? philippineShortDate.format(date) : '-';
}

export function formatIsoDate(value: string | number | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return '-';
  const parts = philippineDay.formatToParts(date);
  return `${datePart(parts, 'year')}-${datePart(parts, 'month')}-${datePart(parts, 'day')}`;
}
