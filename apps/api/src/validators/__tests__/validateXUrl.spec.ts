import { ValidationError } from 'src/types/errors';
import { validateXUrl } from '../validateXUrl';

describe('validateXUrl', () => {
  it('should accept valid X URLs with http protocol', () => {
    expect(() => validateXUrl('http://x.com/profile')).not.toThrow();
    expect(() => validateXUrl('http://www.x.com/profile')).not.toThrow();
    expect(() => validateXUrl('http://business.x.com/profile')).not.toThrow();
  });

  it('should accept valid X URLs with https protocol', () => {
    expect(() => validateXUrl('https://x.com/profile')).not.toThrow();
    expect(() => validateXUrl('https://www.x.com/profile')).not.toThrow();
    expect(() => validateXUrl('https://business.x.com/profile')).not.toThrow();
  });

  it('should reject URLs with invalid protocols', () => {
    expect(() => validateXUrl('ftp://x.com/profile')).toThrow(
      new ValidationError('Invalid X URL'),
    );
    expect(() => validateXUrl('file://x.com/profile')).toThrow(
      new ValidationError('Invalid X URL'),
    );
  });

  it('should reject non-X domains', () => {
    expect(() => validateXUrl('https://twitter.com/profile')).toThrow(
      new ValidationError('Invalid X URL'),
    );
    expect(() => validateXUrl('https://xphishing.com/profile')).toThrow(
      new ValidationError('Invalid X URL'),
    );
  });

  it('should reject malformed URLs', () => {
    expect(() => validateXUrl('not-a-url')).toThrow(
      new ValidationError('Invalid X URL'),
    );
    expect(() => validateXUrl('')).toThrow(
      new ValidationError('Invalid X URL'),
    );
  });
});
