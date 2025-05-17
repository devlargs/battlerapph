import { ValidationError } from 'src/types/errors';

export const validateInstagramUrl = (instagramUrl: string) => {
  try {
    const url = new URL(instagramUrl);
    const hostname = url.hostname.toLowerCase();

    const isInstagramDomain =
      hostname === 'instagram.com' ||
      hostname === 'www.instagram.com' ||
      hostname.endsWith('.instagram.com');

    const isValidProtocol =
      url.protocol === 'http:' || url.protocol === 'https:';

    if (!isValidProtocol || !isInstagramDomain) {
      throw new Error();
    }
  } catch {
    throw new ValidationError('Invalid Instagram URL');
  }
};
