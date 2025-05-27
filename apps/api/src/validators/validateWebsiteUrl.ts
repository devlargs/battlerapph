import { isValidHttpUrl } from 'largs-utils';
import { ValidationError } from 'src/types/errors';

export const validateWebsiteUrl = (websiteUrl: string) => {
  try {
    if (!isValidHttpUrl(websiteUrl)) {
      throw new Error();
    }
  } catch {
    throw new ValidationError('Invalid Website URL');
  }
};
