import { ValidationError } from 'src/types/errors';

export const validateFacebookUrl = (facebookUrl: string) => {
  try {
    const url = new URL(facebookUrl);
    const hostname = url.hostname.toLowerCase();

    const isFacebookDomain =
      hostname === 'facebook.com' ||
      hostname === 'www.facebook.com' ||
      hostname.endsWith('.facebook.com');

    const isValidProtocol =
      url.protocol === 'http:' || url.protocol === 'https:';

    if (!isValidProtocol || !isFacebookDomain) {
      throw new Error();
    }
  } catch {
    throw new ValidationError('Invalid Facebook URL');
  }
};
