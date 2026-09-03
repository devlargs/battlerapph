import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_IMAGE } from 'src/mocks/common/image.mock';
import { MOCK_S3_SERVICE, MOCK_UPLOAD_FILE } from '../../../mocks';
import { S3Service } from '../../s3/s3.service';
import { FileUploadController } from '../file-upload.controller';

describe('FileUploadController', () => {
  let controller: FileUploadController;
  let mockS3Service: any;

  beforeEach(async () => {
    mockS3Service = MOCK_S3_SERVICE;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileUploadController],
      providers: [
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    controller = module.get<FileUploadController>(FileUploadController);

    jest.clearAllMocks();
  });

  describe('uploadFile', () => {
    it('should upload file successfully with valid parameters', async () => {
      const folder = 'user';
      const filename = 'test-image';
      const contentType = 'multipart/form-data';
      mockS3Service.uploadFile.mockResolvedValue(MOCK_IMAGE);

      const result = await controller.uploadFile(
        MOCK_UPLOAD_FILE,
        contentType,
        folder,
        filename,
      );

      expect(mockS3Service.uploadFile).toHaveBeenCalledWith(
        MOCK_UPLOAD_FILE,
        folder,
        filename,
      );
      expect(result).toEqual({
        ...MOCK_IMAGE,
        imageUrl: MOCK_IMAGE.image,
      });
    });

    it('should return the public image url built from the uploaded key', async () => {
      const contentType = 'multipart/form-data';
      mockS3Service.uploadFile.mockResolvedValue({
        image: 'production/emcee/test-image--w=100--h=100.jpg',
        imageBlurHash: 'data:image/jpeg;base64,test-blur-hash',
      });
      mockS3Service.buildPublicUrl.mockReturnValueOnce(
        'https://cdn.test.net/production/emcee/test-image--w=100--h=100.jpg',
      );

      const result = await controller.uploadFile(
        MOCK_UPLOAD_FILE,
        contentType,
        'emcee',
        'test-image',
      );

      expect(mockS3Service.buildPublicUrl).toHaveBeenCalledWith(
        'production/emcee/test-image--w=100--h=100.jpg',
      );
      expect(result.imageUrl).toBe(
        'https://cdn.test.net/production/emcee/test-image--w=100--h=100.jpg',
      );
    });

    it('should throw BadRequestException when content-type is not multipart/form-data', async () => {
      const folder = 'user';
      const filename = 'test-image';
      const contentType = 'application/json';

      await expect(
        controller.uploadFile(MOCK_UPLOAD_FILE, contentType, folder, filename),
      ).rejects.toThrow(
        new BadRequestException('Content-Type must be multipart/form-data'),
      );

      expect(mockS3Service.uploadFile).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when content-type is undefined', async () => {
      const folder = 'user';
      const filename = 'test-image';
      const contentType = undefined;

      await expect(
        controller.uploadFile(MOCK_UPLOAD_FILE, contentType, folder, filename),
      ).rejects.toThrow(
        new BadRequestException('Content-Type must be multipart/form-data'),
      );

      expect(mockS3Service.uploadFile).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when content-type is null', async () => {
      const folder = 'user';
      const filename = 'test-image';
      const contentType = null;

      await expect(
        controller.uploadFile(MOCK_UPLOAD_FILE, contentType, folder, filename),
      ).rejects.toThrow(
        new BadRequestException('Content-Type must be multipart/form-data'),
      );

      expect(mockS3Service.uploadFile).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when content-type is empty string', async () => {
      const folder = 'user';
      const filename = 'test-image';
      const contentType = '';

      await expect(
        controller.uploadFile(MOCK_UPLOAD_FILE, contentType, folder, filename),
      ).rejects.toThrow(
        new BadRequestException('Content-Type must be multipart/form-data'),
      );

      expect(mockS3Service.uploadFile).not.toHaveBeenCalled();
    });

    it('should handle S3 service errors', async () => {
      const folder = 'user';
      const filename = 'test-image';
      const contentType = 'multipart/form-data';
      const error = new Error('S3 upload failed');
      mockS3Service.uploadFile.mockRejectedValue(error);

      await expect(
        controller.uploadFile(MOCK_UPLOAD_FILE, contentType, folder, filename),
      ).rejects.toThrow('S3 upload failed');

      expect(mockS3Service.uploadFile).toHaveBeenCalledWith(
        MOCK_UPLOAD_FILE,
        folder,
        filename,
      );
    });

    it('should work with different folder types', async () => {
      const folders = ['user', 'location', 'event', 'league'];
      const filename = 'test-image';
      const contentType = 'multipart/form-data';
      mockS3Service.uploadFile.mockResolvedValue(MOCK_IMAGE);

      for (const folder of folders) {
        const result = await controller.uploadFile(
          MOCK_UPLOAD_FILE,
          contentType,
          folder,
          filename,
        );

        expect(mockS3Service.uploadFile).toHaveBeenCalledWith(
          MOCK_UPLOAD_FILE,
          folder,
          filename,
        );
        expect(result).toEqual({
          ...MOCK_IMAGE,
          imageUrl: MOCK_IMAGE.image,
        });
      }
    });

    it('should work with different filename formats', async () => {
      const folder = 'user';
      const filenames = ['test-image', 'my-photo', 'profile-picture-123'];
      const contentType = 'multipart/form-data';
      mockS3Service.uploadFile.mockResolvedValue(MOCK_IMAGE);

      for (const filename of filenames) {
        const result = await controller.uploadFile(
          MOCK_UPLOAD_FILE,
          contentType,
          folder,
          filename,
        );

        expect(mockS3Service.uploadFile).toHaveBeenCalledWith(
          MOCK_UPLOAD_FILE,
          folder,
          filename,
        );
        expect(result).toEqual({
          ...MOCK_IMAGE,
          imageUrl: MOCK_IMAGE.image,
        });
      }
    });
  });
});
