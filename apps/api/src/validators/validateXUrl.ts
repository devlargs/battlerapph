import { ValidationError } from 'src/types/errors';

export const validateXUrl = (xUrl: string) => {
  try {
    const url = new URL(xUrl);
    const hostname = url.hostname.toLowerCase();

    const isXDomain =
      hostname === 'x.com' ||
      hostname === 'www.x.com' ||
      hostname.endsWith('.x.com');

    const isValidProtocol =
      url.protocol === 'http:' || url.protocol === 'https:';

    if (!isValidProtocol || !isXDomain) {
      throw new Error();
    }
  } catch {
    throw new ValidationError('Invalid X URL');
  }
};
