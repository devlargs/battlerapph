import { describe, expect, it } from 'vitest';
import { withUploadedImage } from './withUploadedImage';

const uploadResult = {
  image: 'production/emcee/loonie-1234--w=800--h=600.jpg',
  imageBlurHash: 'data:image/jpeg;base64,blur',
  imageUrl: 'https://cdn.test.net/production/emcee/loonie-1234--w=800--h=600.jpg',
};

describe('withUploadedImage', () => {
  it('returns the input untouched when nothing was uploaded', () => {
    const input = {
      alias: 'Loonie',
      imageSource: 'https://example.com/loonie.jpg',
      image: 'production/emcee/loonie.jpg',
    };

    expect(withUploadedImage(input, null)).toBe(input);
  });

  it('attaches the uploaded key and blur hash', () => {
    const input = {
      alias: 'Loonie',
      imageSource: uploadResult.imageUrl,
      image: undefined,
      imageBlurHash: undefined,
    };

    expect(withUploadedImage(input, uploadResult)).toEqual({
      alias: 'Loonie',
      imageSource: uploadResult.imageUrl,
      image: uploadResult.image,
      imageBlurHash: uploadResult.imageBlurHash,
    });
  });

  it('overrides an image already on the input', () => {
    const input = { image: 'production/emcee/old.jpg', imageBlurHash: 'old-blur' };

    expect(withUploadedImage(input, uploadResult)).toEqual({
      image: uploadResult.image,
      imageBlurHash: uploadResult.imageBlurHash,
    });
  });
});
