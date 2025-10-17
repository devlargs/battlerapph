import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { MOCK_IMAGE_URL } from '../../mocks/common/test-files.mock';
import { FileOperationError } from '../../types/errors';
import { getImageFile } from '../getImageFile';

describe('getImageFile', () => {
  const MOCK_IMAGE_BUFFER = Buffer.from('fake-image-data');
  const MOCK_IMAGE_SOURCE = 'https://example.com/test-image.jpg';

  let httpService: jest.Mocked<HttpService>;

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
    } as any;
  });

  describe('successful image download', () => {
    it('should return a properly formatted Express.Multer.File object', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(httpService.get).toHaveBeenCalledWith(MOCK_IMAGE_SOURCE, {
        responseType: 'arraybuffer',
      });

      expect(result).toEqual({
        fieldname: 'file',
        originalname: 'letsdothis.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        buffer: MOCK_IMAGE_BUFFER,
        size: MOCK_IMAGE_BUFFER.length,
        destination: '',
        filename: 'letsdothis.jpg',
        path: '',
        stream: null,
      });
    });

    it('should handle different image sources', async () => {
      const differentSource = 'https://different-domain.com/image.png';
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, differentSource);

      expect(httpService.get).toHaveBeenCalledWith(differentSource, {
        responseType: 'arraybuffer',
      });

      expect(result.buffer).toEqual(MOCK_IMAGE_BUFFER);
      expect(result.size).toBe(MOCK_IMAGE_BUFFER.length);
    });

    it('should use mock image URL from constants', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_URL);

      expect(httpService.get).toHaveBeenCalledWith(MOCK_IMAGE_URL, {
        responseType: 'arraybuffer',
      });

      expect(result.buffer).toEqual(MOCK_IMAGE_BUFFER);
    });
  });

  describe('error handling', () => {
    it('should throw FileOperationError when http request fails', async () => {
      const errorMessage =
        "Cannot read properties of undefined (reading 'subscribe')";
      const httpError = new Error(errorMessage);
      httpService.get.mockReturnValueOnce(throwError(() => httpError));

      await expect(
        getImageFile(httpService, MOCK_IMAGE_SOURCE),
      ).rejects.toThrow(FileOperationError);

      await expect(
        getImageFile(httpService, MOCK_IMAGE_SOURCE),
      ).rejects.toThrow(`Failed to download image: ${errorMessage}`);
    });
  });

  describe('file object structure', () => {
    it('should return file with correct fieldname', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.fieldname).toBe('file');
    });

    it('should return file with correct originalname', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.originalname).toBe('letsdothis.jpg');
    });

    it('should return file with correct encoding', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.encoding).toBe('7bit');
    });

    it('should return file with correct mimetype', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.mimetype).toBe('image/jpeg');
    });

    it('should return file with correct filename', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.filename).toBe('letsdothis.jpg');
    });

    it('should return file with empty destination and path', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.destination).toBe('');
      expect(result.path).toBe('');
    });

    it('should return file with null stream', async () => {
      httpService.get.mockReturnValueOnce(
        of({
          data: MOCK_IMAGE_BUFFER,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: {} as any,
        }),
      );

      const result = await getImageFile(httpService, MOCK_IMAGE_SOURCE);

      expect(result.stream).toBeNull();
    });
  });
});
