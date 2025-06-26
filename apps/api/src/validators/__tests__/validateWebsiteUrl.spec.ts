import { ValidationError } from 'src/types/errors';
import { validateWebsiteUrl } from '../validateWebsiteUrl';

// Mock the isValidHttpUrl function from largs-utils
jest.mock('largs-utils', () => ({
  isValidHttpUrl: (url: string) => {
    // Basic implementation that checks for http/https protocol
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  },
}));

describe('validateWebsiteUrl', () => {
  it('should accept valid website URLs with http protocol', () => {
    expect(() => validateWebsiteUrl('http://example.com')).not.toThrow();
    expect(() => validateWebsiteUrl('http://www.example.com')).not.toThrow();
    expect(() =>
      validateWebsiteUrl('http://subdomain.example.com'),
    ).not.toThrow();
  });

  it('should accept valid website URLs with https protocol', () => {
    expect(() => validateWebsiteUrl('https://example.com')).not.toThrow();
    expect(() => validateWebsiteUrl('https://www.example.com')).not.toThrow();
    expect(() =>
      validateWebsiteUrl('https://subdomain.example.com'),
    ).not.toThrow();
  });

  it('should reject URLs with invalid protocols', () => {
    expect(() => validateWebsiteUrl('ftp://example.com')).toThrow(
      new ValidationError('Invalid Website URL'),
    );
    expect(() => validateWebsiteUrl('file://example.com')).toThrow(
      new ValidationError('Invalid Website URL'),
    );
  });

  it('should reject malformed URLs', () => {
    expect(() => validateWebsiteUrl('not-a-url')).toThrow(
      new ValidationError('Invalid Website URL'),
    );
    expect(() => validateWebsiteUrl('')).toThrow(
      new ValidationError('Invalid Website URL'),
    );
  });
});
