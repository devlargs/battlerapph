import { HttpService } from '@nestjs/axios';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { FileOperationError } from 'src/types/errors';
import {
  MOCK_BLUR_HASHES,
  MOCK_CONFIG_SERVICE,
  MOCK_IMAGE_URL,
  MOCK_IMAGE_URLS,
  MOCK_NAMES,
  MOCK_S3_IMAGE_URL,
  MOCK_UPLOAD_FILE,
} from '../../../mocks';
import { S3Service } from '../s3.service';

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({
    send: jest.fn(),
  })),
  CreateBucketCommand: jest.fn(),
  DeleteObjectCommand: jest.fn(),
  ListObjectsV2Command: jest.fn(),
  PutObjectCommand: jest.fn(),
}));

jest.mock('src/utils/generateHashBlur', () => ({
  generateHashBlur: jest.fn().mockResolvedValue({
    processedBuffer: Buffer.from('test-image-data'),
    blurDataURL: 'data:image/jpeg;base64,test-blur-hash',
    width: 800,
    height: 600,
  }),
  VALID_FOLDERS: ['user', 'location', 'event', 'league'],
}));

jest.mock('src/utils/getImageFile', () => ({
  getImageFile: jest.fn().mockImplementation(() =>
    Promise.resolve({
      buffer: Buffer.from('test-image-data'),
      originalname: 'test-image.jpg',
    }),
  ),
}));

jest.mock('largs-utils', () => ({
  generateSlug: jest.fn().mockReturnValue('test-slug'),
}));

describe('S3Service', () => {
  let service: S3Service;
  let mockS3Client: any;
  let mockHttpService: jest.Mocked<HttpService>;

  beforeEach(async () => {
    mockHttpService = {
      get: jest.fn(),
      post: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        S3Service,
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<S3Service>(S3Service);
    mockS3Client = (service as any).s3Client;

    jest.clearAllMocks();
  });

  describe('ensureBucketExists', () => {
    it('should create bucket successfully', async () => {
      mockS3Client.send.mockResolvedValue({});

      await service.ensureBucketExists();

      expect(mockS3Client.send).toHaveBeenCalled();
    });

    it('should succeed when bucket already exists', async () => {
      const error = new Error(
        'Your previous request to create the named bucket succeeded and you already own it.',
      );
      error.name = 'BucketAlreadyOwnedByYou';
      mockS3Client.send.mockRejectedValue(error);

      await expect(service.ensureBucketExists()).resolves.toBeUndefined();
    });

    it('should throw error when bucket creation fails', async () => {
      const error = new Error('Bucket creation failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(service.ensureBucketExists()).rejects.toThrow(
        'Bucket creation failed',
      );
    });
  });

  describe('getImageCount', () => {
    it('should return image count for collection', async () => {
      MOCK_CONFIG_SERVICE.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({
        Contents: [
          { Key: 'test/user/image1.jpg' },
          { Key: 'test/user/image2.jpg' },
        ],
      });

      const result = await service.getImageCount('user');

      expect(mockS3Client.send).toHaveBeenCalled();
      expect(result).toBe(2);
    });

    it('should return 0 when no images found', async () => {
      MOCK_CONFIG_SERVICE.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({ Contents: undefined });

      const result = await service.getImageCount('user');

      expect(result).toBe(0);
    });

    it('should throw FileOperationError when S3 operation fails', async () => {
      MOCK_CONFIG_SERVICE.get.mockReturnValue('test-bucket');
      const error = new Error('S3 operation failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(service.getImageCount('user')).rejects.toThrow(
        new FileOperationError(
          'Error getting image count for user: S3 operation failed',
        ),
      );
    });
  });

  describe('deleteFile', () => {
    it('should delete file successfully', async () => {
      MOCK_CONFIG_SERVICE.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({});

      const result = await service.deleteFile('user', MOCK_S3_IMAGE_URL);

      expect(mockS3Client.send).toHaveBeenCalled();
      expect(result).toEqual({
        success: true,
        message: 'File deleted successfully',
      });
    });

    it('should return early when imageUrl is null', async () => {
      const result = await service.deleteFile('user', null);

      expect(mockS3Client.send).not.toHaveBeenCalled();
      expect(result).toBeUndefined();
    });

    it('should throw FileOperationError when deletion fails', async () => {
      MOCK_CONFIG_SERVICE.get.mockReturnValue('test-bucket');
      const error = new Error('Deletion failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.deleteFile('user', MOCK_S3_IMAGE_URL),
      ).rejects.toThrow(new FileOperationError('Failed to delete file'));
    });
  });

  describe('uploadFile', () => {
    it('should upload file successfully', async () => {
      MOCK_CONFIG_SERVICE.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({});

      const result = await service.uploadFile(
        MOCK_UPLOAD_FILE,
        'user',
        'test-image',
      );

      expect(mockS3Client.send).toHaveBeenCalled();
      expect(result.imageBlurHash).toBe(MOCK_BLUR_HASHES.TEST_BLUR_HASH);
      expect(result.image).toMatch(
        /^test-bucket\/user\/test-slug-\d+--w=800--h=600\.jpg$/,
      );
    });

    it('should throw BadRequestException for invalid folder', async () => {
      await expect(
        service.uploadFile(MOCK_UPLOAD_FILE, 'invalid-folder', 'test-image'),
      ).rejects.toThrow(
        new BadRequestException(
          'Folder must be one of: user, location, event, league',
        ),
      );
    });

    it('should throw BadRequestException when bucket creation fails', async () => {
      mockS3Client.send.mockRejectedValue({ name: 'NoSuchBucket' });

      await expect(
        service.uploadFile(MOCK_UPLOAD_FILE, 'user', 'test-image'),
      ).rejects.toThrow(new BadRequestException('Failed to create S3 bucket'));
    });

    it('should throw BadRequestException for other upload errors', async () => {
      const error = new Error('Upload failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.uploadFile(MOCK_UPLOAD_FILE, 'user', 'test-image'),
      ).rejects.toThrow(new BadRequestException('Upload failed'));
    });
  });

  describe('uploadFileFromUrl', () => {
    it('should upload file from URL successfully', async () => {
      const result = await service.uploadFileFromUrl(
        MOCK_IMAGE_URL,
        'user',
        'test-image',
      );

      expect(result.imageBlurHash).toBe(MOCK_BLUR_HASHES.TEST_BLUR_HASH);
      expect(result.image).toMatch(
        /^test-bucket\/user\/test-slug-\d+--w=800--h=600\.jpg$/,
      );
    });

    it('should throw FileOperationError when upload fails', async () => {
      const error = new Error('Upload failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.uploadFileFromUrl(MOCK_IMAGE_URL, 'user', 'test-image'),
      ).rejects.toThrow(new FileOperationError('Upload failed'));
    });
  });

  describe('transformUpdateInput', () => {
    const mockInput = {
      name: MOCK_NAMES.UPDATED,
      imageSource: MOCK_IMAGE_URLS.EXAMPLE_NEW_IMAGE,
    };

    it('should transform input with new image source', async () => {
      const result = await service.transformUpdateInput(
        mockInput,
        MOCK_IMAGE_URLS.S3_USER_OLD_IMAGE,
        'user',
        'test-image',
        MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      );

      expect(result.name).toBe(MOCK_NAMES.UPDATED);
      expect(result.imageSource).toBe(MOCK_IMAGE_URLS.EXAMPLE_NEW_IMAGE);
      expect(result.imageBlurHash).toBe(MOCK_BLUR_HASHES.TEST_BLUR_HASH);
      expect(result.image).toMatch(
        /^test-bucket\/user\/test-slug-\d+--w=800--h=600\.jpg$/,
      );
    });

    it('should delete old image when image source changes', async () => {
      await service.transformUpdateInput(
        mockInput,
        MOCK_IMAGE_URLS.S3_USER_OLD_IMAGE,
        'user',
        'test-image',
        MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      );

      expect(mockS3Client.send).toHaveBeenCalled();
    });

    it('should keep an already uploaded image instead of uploading it again', async () => {
      const uploadFileFromUrl = jest.spyOn(service, 'uploadFileFromUrl');
      const inputWithUploadedImage = {
        ...mockInput,
        image: 'test-bucket/user/already-uploaded--w=800--h=600.jpg',
        imageBlurHash: 'data:image/jpeg;base64,already-uploaded',
      };

      const result = await service.transformUpdateInput(
        inputWithUploadedImage,
        MOCK_IMAGE_URLS.S3_USER_OLD_IMAGE,
        'user',
        'test-image',
        MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      );

      expect(uploadFileFromUrl).not.toHaveBeenCalled();
      expect(result.image).toBe(
        'test-bucket/user/already-uploaded--w=800--h=600.jpg',
      );
      expect(result.imageBlurHash).toBe(
        'data:image/jpeg;base64,already-uploaded',
      );
      uploadFileFromUrl.mockRestore();
    });

    it('should not process image when imageSource is undefined', async () => {
      const inputWithoutImageSource = { name: MOCK_NAMES.UPDATED };

      const result = await service.transformUpdateInput(
        inputWithoutImageSource,
        MOCK_IMAGE_URLS.S3_USER_OLD_IMAGE,
        'user',
        'test-image',
        MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      );

      expect(result).toEqual({
        name: MOCK_NAMES.UPDATED,
      });
    });

    it('should clear image fields when imageSource is null or empty', async () => {
      const inputWithNullImage = { ...mockInput, imageSource: null };

      const result = await service.transformUpdateInput(
        inputWithNullImage,
        MOCK_IMAGE_URLS.S3_USER_OLD_IMAGE,
        'user',
        'test-image',
        MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      );

      expect(result).toEqual({
        name: MOCK_NAMES.UPDATED,
        imageSource: null,
        imageBlurHash: null,
        image: null,
      });
    });

    it('should throw FileOperationError when old image deletion fails', async () => {
      const error = new Error('Failed to delete file');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.transformUpdateInput(
          mockInput,
          MOCK_IMAGE_URLS.S3_USER_OLD_IMAGE,
          'user',
          'test-image',
          MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
        ),
      ).rejects.toThrow(
        new FileOperationError(
          'Failed to delete old image from S3: Failed to delete file',
        ),
      );
    });
  });
});
