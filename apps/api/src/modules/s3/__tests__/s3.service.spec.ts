import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { FileOperationError } from 'src/types/errors';
import { mockConfigService } from '../../../mocks';
import { S3Service } from '../s3.service';

// Mock AWS SDK
jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({
    send: jest.fn(),
  })),
  CreateBucketCommand: jest.fn(),
  DeleteObjectCommand: jest.fn(),
  ListObjectsV2Command: jest.fn(),
  PutObjectCommand: jest.fn(),
}));

// Mock utility functions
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
  getImageFile: jest.fn().mockResolvedValue({
    buffer: Buffer.from('test-image-data'),
    originalname: 'test-image.jpg',
  }),
}));

jest.mock('largs-utils', () => ({
  generateSlug: jest.fn().mockReturnValue('test-slug'),
}));

describe('S3Service', () => {
  let service: S3Service;
  let mockS3Client: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        S3Service,
        {
          provide: ConfigService,
          useValue: mockConfigService,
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
      mockConfigService.get.mockReturnValue('test-bucket');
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
      mockConfigService.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({ Contents: undefined });

      const result = await service.getImageCount('user');

      expect(result).toBe(0);
    });

    it('should throw FileOperationError when S3 operation fails', async () => {
      mockConfigService.get.mockReturnValue('test-bucket');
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
      mockConfigService.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({});

      const result = await service.deleteFile(
        'user',
        'https://test-bucket.s3.amazonaws.com/test/user/image.jpg',
      );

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
      mockConfigService.get.mockReturnValue('test-bucket');
      const error = new Error('Deletion failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.deleteFile(
          'user',
          'https://test-bucket.s3.amazonaws.com/test/user/image.jpg',
        ),
      ).rejects.toThrow(new FileOperationError('Failed to delete file'));
    });
  });

  describe('uploadFile', () => {
    const mockFile: Express.Multer.File = {
      buffer: Buffer.from('test-image-data'),
      originalname: 'test-image.jpg',
      fieldname: 'image',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      size: 1024,
      stream: null as any,
      destination: null as any,
      filename: null as any,
      path: null as any,
    };

    it('should upload file successfully', async () => {
      mockConfigService.get.mockReturnValue('test-bucket');
      mockS3Client.send.mockResolvedValue({});

      const result = await service.uploadFile(mockFile, 'user', 'test-image');

      expect(mockS3Client.send).toHaveBeenCalled();
      expect(result.imageBlurHash).toBe(
        'data:image/jpeg;base64,test-blur-hash',
      );
      expect(result.image).toMatch(
        /^https:\/\/test-bucket\.s3\.amazonaws\.com\/test-bucket\/user\/test-slug-\d+--w=800--h=600\.jpg$/,
      );
    });

    it('should throw BadRequestException for invalid folder', async () => {
      await expect(
        service.uploadFile(mockFile, 'invalid-folder', 'test-image'),
      ).rejects.toThrow(
        new BadRequestException(
          'Folder must be one of: user, location, event, league',
        ),
      );
    });

    it('should throw BadRequestException when bucket creation fails', async () => {
      mockS3Client.send.mockRejectedValue({ name: 'NoSuchBucket' });

      await expect(
        service.uploadFile(mockFile, 'user', 'test-image'),
      ).rejects.toThrow(new BadRequestException('Failed to create S3 bucket'));
    });

    it('should throw BadRequestException for other upload errors', async () => {
      const error = new Error('Upload failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.uploadFile(mockFile, 'user', 'test-image'),
      ).rejects.toThrow(new BadRequestException('Upload failed'));
    });
  });

  describe('uploadFileFromUrl', () => {
    it('should upload file from URL successfully', async () => {
      const mockGetImageFile = jest.fn().mockResolvedValue({
        buffer: Buffer.from('test-image-data'),
        originalname: 'test-image.jpg',
      });
      jest.doMock('src/utils/getImageFile', () => ({
        getImageFile: mockGetImageFile,
      }));

      const result = await service.uploadFileFromUrl(
        'https://example.com/image.jpg',
        'user',
        'test-image',
      );

      expect(result.imageBlurHash).toBe(
        'data:image/jpeg;base64,test-blur-hash',
      );
      expect(result.image).toMatch(
        /^https:\/\/test-bucket\.s3\.amazonaws\.com\/test-bucket\/user\/test-slug-\d+--w=800--h=600\.jpg$/,
      );
    });

    it('should throw FileOperationError when upload fails', async () => {
      const error = new Error('Upload failed');
      mockS3Client.send.mockRejectedValue(error);

      await expect(
        service.uploadFileFromUrl(
          'https://example.com/image.jpg',
          'user',
          'test-image',
        ),
      ).rejects.toThrow(new FileOperationError('Upload failed'));
    });
  });

  describe('transformUpdateInput', () => {
    const mockInput = {
      name: 'Updated Name',
      imageSource: 'https://example.com/new-image.jpg',
    };

    it('should transform input with new image source', async () => {
      const result = await service.transformUpdateInput(
        mockInput,
        'https://test-bucket.s3.amazonaws.com/test/user/old-image.jpg',
        'user',
        'test-image',
        'https://example.com/old-image.jpg',
      );

      expect(result.name).toBe('Updated Name');
      expect(result.imageSource).toBe('https://example.com/new-image.jpg');
      expect(result.imageBlurHash).toBe(
        'data:image/jpeg;base64,test-blur-hash',
      );
      expect(result.image).toMatch(
        /^https:\/\/test-bucket\.s3\.amazonaws\.com\/test-bucket\/user\/test-slug-\d+--w=800--h=600\.jpg$/,
      );
    });

    it('should delete old image when image source changes', async () => {
      await service.transformUpdateInput(
        mockInput,
        'https://test-bucket.s3.amazonaws.com/test/user/old-image.jpg',
        'user',
        'test-image',
        'https://example.com/old-image.jpg',
      );

      expect(mockS3Client.send).toHaveBeenCalled();
    });

    it('should not process image when imageSource is undefined', async () => {
      const inputWithoutImageSource = { name: 'Updated Name' };

      const result = await service.transformUpdateInput(
        inputWithoutImageSource,
        'https://test-bucket.s3.amazonaws.com/test/user/old-image.jpg',
        'user',
        'test-image',
        'https://example.com/old-image.jpg',
      );

      expect(result).toEqual({
        name: 'Updated Name',
      });
    });

    it('should clear image fields when imageSource is null or empty', async () => {
      const inputWithNullImage = { ...mockInput, imageSource: null };

      const result = await service.transformUpdateInput(
        inputWithNullImage,
        'https://test-bucket.s3.amazonaws.com/test/user/old-image.jpg',
        'user',
        'test-image',
        'https://example.com/old-image.jpg',
      );

      expect(result).toEqual({
        name: 'Updated Name',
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
          'https://test-bucket.s3.amazonaws.com/test/user/old-image.jpg',
          'user',
          'test-image',
          'https://example.com/old-image.jpg',
        ),
      ).rejects.toThrow(
        new FileOperationError(
          'Failed to delete old image from S3: Failed to delete file',
        ),
      );
    });
  });
});
