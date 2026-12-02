import { isValidHttpUrl } from 'largs-utils';

export const validateUrl = (value: string | undefined | null) => {
  return !value ? undefined : isValidHttpUrl(value) ? '' : 'Invalid URL';
};
