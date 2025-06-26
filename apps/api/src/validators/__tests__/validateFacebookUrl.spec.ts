import { ValidationError } from 'src/types/errors';
import { validateFacebookUrl } from '../validateFacebookUrl';

describe('validateFacebookUrl', () => {
  it('should accept valid Facebook URLs with http protocol', () => {
    expect(() =>
      validateFacebookUrl('http://facebook.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateFacebookUrl('http://www.facebook.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateFacebookUrl('http://business.facebook.com/profile'),
    ).not.toThrow();
  });

  it('should accept valid Facebook URLs with https protocol', () => {
    expect(() =>
      validateFacebookUrl('https://facebook.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateFacebookUrl('https://www.facebook.com/profile'),
    ).not.toThrow();
    expect(() =>
      validateFacebookUrl('https://business.facebook.com/profile'),
    ).not.toThrow();
  });

  it('should reject URLs with invalid protocols', () => {
    expect(() => validateFacebookUrl('ftp://facebook.com/profile')).toThrow(
      new ValidationError('Invalid Facebook URL'),
    );
    expect(() => validateFacebookUrl('file://facebook.com/profile')).toThrow(
      new ValidationError('Invalid Facebook URL'),
    );
  });

  it('should reject non-Facebook domains', () => {
    expect(() => validateFacebookUrl('https://instagram.com/profile')).toThrow(
      new ValidationError('Invalid Facebook URL'),
    );
    expect(() =>
      validateFacebookUrl('https://facebookphishing.com/profile'),
    ).toThrow(new ValidationError('Invalid Facebook URL'));
  });

  it('should reject malformed URLs', () => {
    expect(() => validateFacebookUrl('not-a-url')).toThrow(
      new ValidationError('Invalid Facebook URL'),
    );
    expect(() => validateFacebookUrl('')).toThrow(
      new ValidationError('Invalid Facebook URL'),
    );
  });
});
