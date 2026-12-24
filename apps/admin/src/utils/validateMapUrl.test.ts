import { describe, expect, it } from 'vitest';
import { validateMapEmbedUrl, validateMapsLink } from './validateMapUrl';

const EMBED = 'https://www.google.com/maps/embed?pb=!1m18';
const SHARE = 'https://maps.app.goo.gl/abc';

describe('map address checks', () => {
  it('accepts an embed address or nothing as the embed', () => {
    expect(validateMapEmbedUrl(EMBED)).toBeUndefined();
    expect(validateMapEmbedUrl('')).toBeUndefined();
  });

  it('refuses a share link as the embed and says where it goes', () => {
    expect(validateMapEmbedUrl(SHARE)).toContain('Google Maps link field');
    expect(validateMapEmbedUrl('http://abc.com')).toContain('Must start with');
  });

  it('accepts only a Google Maps link as the link', () => {
    expect(validateMapsLink(SHARE)).toBeUndefined();
    expect(validateMapsLink('')).toBeUndefined();
    expect(validateMapsLink(EMBED)).toBeDefined();
    expect(validateMapsLink('http://abc.com')).toBeDefined();
  });
});
