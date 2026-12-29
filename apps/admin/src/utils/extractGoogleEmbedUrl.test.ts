import { describe, expect, it } from 'vitest';
import { extractGoogleEmbedUrl } from './extractGoogleEmbedUrl';

describe('extractGoogleEmbedUrl', () => {
  it('extracts the src from a full iframe snippet', () => {
    const iframe =
      '<iframe src="https://www.google.com/maps/embed?pb=!1m18!2sMakati%20Central%20Square" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';

    expect(extractGoogleEmbedUrl(iframe)).toBe(
      'https://www.google.com/maps/embed?pb=!1m18!2sMakati%20Central%20Square'
    );
  });

  it('handles single-quoted src attributes', () => {
    const iframe = "<iframe src='https://www.google.com/maps/embed?pb=abc' width='600'></iframe>";

    expect(extractGoogleEmbedUrl(iframe)).toBe('https://www.google.com/maps/embed?pb=abc');
  });

  it('keeps an apostrophe inside a double-quoted src', () => {
    const iframe =
      '<iframe src="https://www.google.com/maps/embed?pb=!1m3!2sYam\'s%20Pool!5e0" width="600"></iframe>';

    expect(extractGoogleEmbedUrl(iframe)).toBe(
      "https://www.google.com/maps/embed?pb=!1m3!2sYam's%20Pool!5e0"
    );
  });

  it('returns a raw url unchanged', () => {
    const url = 'https://www.google.com/maps/embed?pb=abc';
    expect(extractGoogleEmbedUrl(url)).toBe(url);
  });

  it('trims surrounding whitespace', () => {
    expect(extractGoogleEmbedUrl('  https://example.com  ')).toBe('https://example.com');
  });

  it('returns an empty string for empty input', () => {
    expect(extractGoogleEmbedUrl('')).toBe('');
    expect(extractGoogleEmbedUrl(undefined)).toBe('');
    expect(extractGoogleEmbedUrl(null)).toBe('');
  });
});
