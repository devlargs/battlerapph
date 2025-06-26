import { ValidationError } from 'src/types/errors';
import { validateInstagramUrl } from '../validateInstagramUrl';

describe('validateInstagramUrl', () => {
  it('should accept valid Instagram URLs with http protocol', () => {
    expect(() =>
      validateInstagramUrl('http://instagram.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateInstagramUrl('http://www.instagram.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateInstagramUrl('http://business.instagram.com/profile'),
    ).not.toThrow();
  });

  it('should accept valid Instagram URLs with https protocol', () => {
    expect(() =>
      validateInstagramUrl('https://instagram.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateInstagramUrl('https://www.instagram.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateInstagramUrl('https://business.instagram.com/profile'),
    ).not.toThrow();
  });

  it('should reject URLs with invalid protocols', () => {
    expect(() => validateInstagramUrl('ftp://instagram.com/profile')).toThrow(
      new ValidationError('Invalid Instagram URL'),
    );
    expect(() => validateInstagramUrl('file://instagram.com/profile')).toThrow(
      new ValidationError('Invalid Instagram URL'),
    );
  });

  it('should reject non-Instagram domains', () => {
    expect(() => validateInstagramUrl('https://facebook.com/profile')).toThrow(
      new ValidationError('Invalid Instagram URL'),
    );
    expect(() =>
      validateInstagramUrl('https://instagramphishing.com/profile'),
    ).toThrow(new ValidationError('Invalid Instagram URL'));
  });

  it('should reject malformed URLs', () => {
    expect(() => validateInstagramUrl('not-a-url')).toThrow(
      new ValidationError('Invalid Instagram URL'),
    );
    expect(() => validateInstagramUrl('')).toThrow(
      new ValidationError('Invalid Instagram URL'),
    );
  });
});
