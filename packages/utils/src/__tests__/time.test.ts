import { afterEach, describe, expect, it } from 'vitest';
import {
  formatDuration,
  currentMonthYear,
  formatIsoDate,
  formatMonthYearLabel,
  formatShortDate,
  formatTimestamp,
} from '../index';

describe('formatTimestamp', () => {
  it.each([
    [0, '0:00'],
    [5, '0:05'],
    [59.99, '0:59'],
    [60, '1:00'],
    [125.9, '2:05'],
    [3600, '60:00'],
    [-3, '0:00'],
    [Number.NaN, '0:00'],
    [Number.POSITIVE_INFINITY, '0:00'],
  ])('formats %s as %s', (seconds, expected) => {
    expect(formatTimestamp(seconds)).toBe(expected);
  });
});

describe('currentMonthYear', () => {
  it('gives the month as YYYY-MM', () => {
    expect(currentMonthYear(new Date('2026-03-15T04:00:00Z'))).toBe('2026-03');
    expect(currentMonthYear(new Date('2026-12-31T08:00:00Z'))).toBe('2026-12');
  });

  it('follows Philippine time, not the device time zone', () => {
    expect(currentMonthYear(new Date('2026-02-28T19:00:00Z'))).toBe('2026-03');
    expect(currentMonthYear(new Date('2026-02-28T15:59:59Z'))).toBe('2026-02');
    expect(currentMonthYear(new Date('2026-12-31T16:00:00Z'))).toBe('2027-01');
  });

  it('defaults to now', () => {
    expect(currentMonthYear()).toMatch(/^\d{4}-\d{2}$/);
  });
});

describe('formatMonthYearLabel', () => {
  it('labels a month', () => {
    expect(formatMonthYearLabel('2026-03')).toBe('March 2026');
  });

  it('returns an unparseable value unchanged', () => {
    expect(formatMonthYearLabel('soon')).toBe('soon');
  });
});

describe('formatShortDate', () => {
  it('formats a date', () => {
    expect(formatShortDate('2026-03-05T04:00:00Z')).toBe('Mar 05, 2026');
    expect(formatShortDate(new Date(Date.UTC(2026, 2, 5)))).toBe('Mar 05, 2026');
  });

  it('gives the calendar day in Philippine time', () => {
    expect(formatShortDate('2024-03-09T16:00:00Z')).toBe('Mar 10, 2024');
    expect(formatShortDate('2024-03-09T15:59:59Z')).toBe('Mar 09, 2024');
  });

  it.each(['not a date', '', null, undefined])('shows - for %s', (value) => {
    expect(formatShortDate(value)).toBe('-');
  });
});

describe('formatIsoDate', () => {
  it('gives the calendar date in Philippine time', () => {
    expect(formatIsoDate('2024-03-09T16:00:00Z')).toBe('2024-03-10');
    expect(formatIsoDate('2026-03-05T00:00:00Z')).toBe('2026-03-05');
    expect(formatIsoDate('2026-03-05T23:30:00Z')).toBe('2026-03-06');
    expect(formatIsoDate('2026-12-31T16:00:00Z')).toBe('2027-01-01');
  });

  it.each(['not a date', '', null, undefined])('shows - for %s', (value) => {
    expect(formatIsoDate(value)).toBe('-');
  });
});

describe('device time zone', () => {
  const originalZone = process.env.TZ;

  afterEach(() => {
    if (originalZone === undefined) delete process.env.TZ;
    else process.env.TZ = originalZone;
  });

  const render = () => ({
    month: currentMonthYear(new Date('2026-11-30T17:00:00Z')),
    label: formatMonthYearLabel('2026-03'),
    short: formatShortDate('2024-03-09T16:00:00Z'),
    iso: formatIsoDate('2024-03-09T16:00:00Z'),
  });

  it.each(['UTC', 'Asia/Manila', 'America/Los_Angeles', 'Pacific/Kiritimati'])(
    'gives the same output under TZ=%s',
    (zone) => {
      process.env.TZ = zone;
      expect(render()).toEqual({
        month: '2026-12',
        label: 'March 2026',
        short: 'Mar 10, 2024',
        iso: '2024-03-10',
      });
    }
  );
});

describe('formatDuration', () => {
  it.each([
    [null, ''],
    [undefined, ''],
    [0, '0:00'],
    [907, '15:07'],
    [3599, '59:59'],
    [3600, '1:00:00'],
    [3725.9, '1:02:05'],
  ])('formats %s as %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});
