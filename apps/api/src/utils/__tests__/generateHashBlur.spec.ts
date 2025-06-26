import { decode, encode } from 'blurhash';
import { createCanvas, loadImage } from 'canvas';
import { VALID_FOLDERS, generateHashBlur } from '../generateHashBlur';

jest.mock('blurhash', () => ({
  encode: jest.fn().mockReturnValue('MOCKBLURHASH'),
  decode: jest.fn().mockReturnValue(new Uint8ClampedArray(100)),
}));

jest.mock('canvas', () => {
  const mockCtx = {
    imageSmoothingEnabled: false,
    drawImage: jest.fn(),
    getImageData: jest.fn().mockReturnValue({
      data: new Uint8ClampedArray(100),
    }),
    createImageData: jest.fn().mockReturnValue({
      data: new Uint8ClampedArray(100),
    }),
    putImageData: jest.fn(),
  };

  const mockCanvas = {
    getContext: jest.fn().mockReturnValue(mockCtx),
    toDataURL: jest.fn().mockReturnValue('data:image/jpeg;base64,mockDataUrl'),
    toBuffer: jest.fn().mockReturnValue(Buffer.from('processed-image')),
  };

  return {
    createCanvas: jest.fn().mockReturnValue(mockCanvas),
    loadImage: jest.fn().mockImplementation(() => {
      return Promise.resolve({
        width: 2000,
        height: 1500,
      });
    }),
  };
});

describe('generateHashBlur', () => {
  const mockBuffer = Buffer.from('mock-image-data');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('functionality', () => {
    it('should generate blurhash and processed image', async () => {
      const result = await generateHashBlur(mockBuffer, 'user');

      expect(loadImage).toHaveBeenCalledWith(mockBuffer);
      expect(createCanvas).toHaveBeenCalled();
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
      expect(createCanvas).toHaveBeenCalledWith(800, 600);
    });

    it('should handle different folder constraints correctly', async () => {
      await generateHashBlur(mockBuffer, 'location');
      expect(createCanvas).toHaveBeenCalledWith(1440, 1080);
    });

    it('should not resize image if within constraints', async () => {
      (loadImage as jest.Mock).mockResolvedValueOnce({
        width: 400,
        height: 300,
      });

      await generateHashBlur(mockBuffer, 'user');

      expect(createCanvas).toHaveBeenCalledWith(400, 300);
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
      expect(createCanvas).toHaveBeenCalledWith(1440, 1080);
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
