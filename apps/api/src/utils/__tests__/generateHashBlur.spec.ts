import { decode, encode } from 'blurhash';
import sharp from 'sharp';
import { VALID_FOLDERS, generateHashBlur } from '../generateHashBlur';

jest.mock('blurhash', () => ({
  encode: jest.fn().mockReturnValue('MOCKBLURHASH'),
  decode: jest.fn().mockReturnValue(new Uint8ClampedArray(100)),
}));

jest.mock('sharp', () => {
  const resizeCalls: Array<{ width: number; height: number }> = [];
  let nextMetadata: { width: number; height: number } | null = null;

  const makeInstance = (opts?: { raw?: boolean }) => {
    let resizedWidth = 0;
    let resizedHeight = 0;
    let isRawPipeline = false;
    const isBlurPipeline = Boolean(opts?.raw);

    const instance: any = {};
    instance.metadata = jest
      .fn()
      .mockResolvedValue(nextMetadata ?? { width: 2000, height: 1500 });
    // consume nextMetadata for only the first call
    nextMetadata = null;

    instance.resize = jest.fn((w: number, h: number) => {
      resizedWidth = w;
      resizedHeight = h;
      resizeCalls.push({ width: w, height: h });
      return instance;
    });
    instance.ensureAlpha = jest.fn(() => instance);
    instance.raw = jest.fn(() => {
      isRawPipeline = true;
      return instance;
    });
    instance.jpeg = jest.fn(() => instance);
    instance.toBuffer = jest.fn((arg?: any) => {
      if (isBlurPipeline) {
        // Return an object whose toString('base64') returns 'mockDataUrl'
        return Promise.resolve({ toString: () => 'mockDataUrl' } as any);
      }
      if (isRawPipeline && arg && arg.resolveWithObject) {
        const size = Math.max(1, resizedWidth * resizedHeight * 4);
        return Promise.resolve({ data: new Uint8Array(size) });
      }
      return Promise.resolve(Buffer.from('processed-image'));
    });
    return instance;
  };

  const sharpFn: any = (input: any, options?: any) => {
    if (options && options.raw) {
      return makeInstance({ raw: true });
    }
    return makeInstance();
  };

  sharpFn.__getResizeCalls = () => resizeCalls;
  sharpFn.__setNextMetadata = (meta: { width: number; height: number }) => {
    nextMetadata = meta;
  };
  return { __esModule: true, default: sharpFn };
});

describe('generateHashBlur', () => {
  const mockBuffer = Buffer.from('mock-image-data');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('functionality', () => {
    it('should generate blurhash and processed image', async () => {
      const result = await generateHashBlur(mockBuffer, 'user');

      expect(encode).toHaveBeenCalled();
      expect(decode).toHaveBeenCalled();

      expect(result).toEqual({
        width: 2000,
        height: 1500,
        blurhash: 'MOCKBLURHASH',
        blurDataURL: 'data:image/jpeg;base64,mockDataUrl',
        processedBuffer: expect.any(Buffer),
      });
    });

    it('should resize image according to folder constraints', async () => {
      await generateHashBlur(mockBuffer, 'user');
      const calls = (sharp as any).__getResizeCalls();
      expect(calls).toEqual(
        expect.arrayContaining([{ width: 800, height: 600 }]),
      );
    });

    it('should handle different folder constraints correctly', async () => {
      await generateHashBlur(mockBuffer, 'location');
      const calls = (sharp as any).__getResizeCalls();
      expect(calls).toEqual(
        expect.arrayContaining([{ width: 1440, height: 1080 }]),
      );
    });

    it('should not resize image if within constraints', async () => {
      // Set metadata to a smaller image for this test
      (sharp as any).__setNextMetadata({ width: 400, height: 300 });
      await generateHashBlur(mockBuffer, 'user');

      const calls = (sharp as any).__getResizeCalls();
      expect(calls).toEqual(
        expect.arrayContaining([{ width: 400, height: 300 }]),
      );
    });
  });

  describe('folder constraints', () => {
    it('should validate folder types against VALID_FOLDERS', () => {
      expect(VALID_FOLDERS).toContain('user');
      expect(VALID_FOLDERS).toContain('emcee');
      expect(VALID_FOLDERS).toContain('location');
      expect(VALID_FOLDERS).toContain('event');
      expect(VALID_FOLDERS).toContain('battle');
      expect(VALID_FOLDERS).toContain('league');
      expect(VALID_FOLDERS).toContain('test');
    });

    it('should use test folder constraints for test folder', async () => {
      await generateHashBlur(mockBuffer, 'test');
      const calls = (sharp as any).__getResizeCalls();
      expect(calls).toEqual(
        expect.arrayContaining([{ width: 1440, height: 1080 }]),
      );
    });
  });

  describe('returned values', () => {
    it('should return the original image dimensions', async () => {
      const result = await generateHashBlur(mockBuffer, 'user');

      expect(result.width).toBe(2000);
      expect(result.height).toBe(1500);
    });

    it('should return blurhash string', async () => {
      const result = await generateHashBlur(mockBuffer, 'user');

      expect(result.blurhash).toBe('MOCKBLURHASH');
    });

    it('should return blur data URL', async () => {
      const result = await generateHashBlur(mockBuffer, 'user');

      expect(result.blurDataURL).toBe('data:image/jpeg;base64,mockDataUrl');
    });

    it('should return processed buffer', async () => {
      const result = await generateHashBlur(mockBuffer, 'user');

      expect(result.processedBuffer).toEqual(Buffer.from('processed-image'));
    });
  });
});
