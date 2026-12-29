import { describe, expect, it } from 'vitest';
import {
  accountInitials,
  isValidUsername,
  collapseWhitespace,
  highlightSegments,
  initials,
  macroCaseToTitle,
  stripHtml,
  truncate,
} from '../index';

describe('collapseWhitespace', () => {
  it('collapses runs and trims', () => {
    expect(collapseWhitespace('  a \n\t b  ')).toBe('a b');
  });
});

describe('stripHtml', () => {
  it('removes tags and decodes entities', () => {
    expect(stripHtml('<p>Tom &amp; Jerry</p>')).toBe('Tom & Jerry');
    expect(stripHtml('<b>a</b>&nbsp;&lt;b&gt; &quot;c&quot; &#39;d&#039; &apos;e&apos;')).toBe(
      `a <b> "c" 'd' 'e'`
    );
  });
});

describe('truncate', () => {
  it('leaves short text alone', () => {
    expect(truncate('  short   text ', 20)).toBe('short text');
  });

  it('cuts on a word boundary with an ellipsis', () => {
    const long = 'word '.repeat(60);
    const result = truncate(long, 160);
    expect(result.length).toBeLessThanOrEqual(160);
    expect(result.endsWith('word…')).toBe(true);
  });

  it('drops trailing punctuation before the ellipsis', () => {
    expect(truncate('alpha beta, gamma delta epsilon', 13)).toBe('alpha beta…');
  });

  it('cuts mid-word when the last space is too early', () => {
    expect(truncate('a supercalifragilistic', 10)).toBe('a superca…');
  });
});

describe('highlightSegments', () => {
  it('marks matching terms', () => {
    expect(highlightSegments('Loonie vs Abra', 'abra')).toEqual([
      { text: 'Loonie vs ', match: false },
      { text: 'Abra', match: true },
    ]);
  });

  it('matches every term and reproduces the text', () => {
    const segments = highlightSegments('Loonie vs Abra', 'loonie abra');
    expect(segments.map((segment) => segment.text).join('')).toBe('Loonie vs Abra');
    expect(segments.filter((segment) => segment.match).map((segment) => segment.text)).toEqual([
      'Loonie',
      'Abra',
    ]);
  });

  it('treats regex characters literally', () => {
    expect(highlightSegments('a.b axb', 'a.b')).toEqual([
      { text: 'a.b', match: true },
      { text: ' axb', match: false },
    ]);
  });

  it('returns the whole text for a blank query', () => {
    expect(highlightSegments('Loonie', '   ')).toEqual([{ text: 'Loonie', match: false }]);
  });
});

describe('display names', () => {
  it('turns MACRO_CASE into Title Case', () => {
    expect(macroCaseToTitle('MAINTENANCE_MODE')).toBe('Maintenance Mode');
  });

  it('gives initials', () => {
    expect(initials('Juan Dela Cruz')).toBe('JDC');
  });
});

describe('accountInitials', () => {
  it('uses the first letter of the first name and of the surname', () => {
    expect(accountInitials({ firstName: 'ralph', lastName: 'Largo', email: 'x@example.com' })).toBe('RL');
  });

  it('uses one letter when only one name is set', () => {
    expect(accountInitials({ firstName: ' Ralph ', lastName: '', email: 'x@example.com' })).toBe('R');
    expect(accountInitials({ firstName: null, lastName: 'Largo', email: 'x@example.com' })).toBe('L');
  });

  it('falls back to the first letter of the email', () => {
    expect(accountInitials({ firstName: '', lastName: ' ', email: 'fan@example.com' })).toBe('F');
  });

  it('is empty when nothing is known', () => {
    expect(accountInitials({})).toBe('');
  });
});

describe('isValidUsername', () => {
  it.each(['fan', 'Fan.One_2-3', '1st', 'a'.repeat(30)])('accepts %s', (username) => {
    expect(isValidUsername(username)).toBe(true);
  });

  it.each(['', 'ab', 'a'.repeat(31), 'fan 123', '.fan', '-fan', 'fan/1', 'fañ', 'fan\n'])('refuses %j', (username) => {
    expect(isValidUsername(username)).toBe(false);
  });
});
