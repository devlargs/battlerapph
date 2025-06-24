import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenError,
  ResourceNotFoundError,
  ValidationError,
} from 'src/types/errors';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_USER,
  MOCK_USER_MODEL,
} from '../../../mocks';
import { S3Service } from '../../s3/s3.service';
import { CreateUserInput, UpdateUserInput } from '../user.input';
import { User } from '../user.model';
import { UserService } from '../user.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashedPassword'),
  compare: jest.fn().mockResolvedValue(true),
}));

jest.mock('src/utils/paginateList', () => ({
  paginateList: jest.fn().mockResolvedValue({
    edges: [{ node: MOCK_USER }],
    pageInfo: { hasNextPage: false, hasPreviousPage: false },
    totalCount: 1,
  }),
}));

describe('UserService', () => {
  let service: UserService;
  let mockS3Service: any;

  beforeEach(async () => {
    mockS3Service = MOCK_S3_SERVICE;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: MOCK_USER_MODEL,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    const createUserInput: CreateUserInput = {
      emailAddress: 'new@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'user',
      username: 'janesmith',
      image: null,
      imageBlurHash: null,
      createdBy: 'user_123',
    };

    it('should create a new user successfully', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create(createUserInput);

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: 'new@example.com',
      });
      expect(MOCK_USER_MODEL).toHaveBeenCalledWith({
        ...createUserInput,
        password: 'hashedPassword',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(MOCK_USER);
    });

    it('should throw ValidationError if email already exists', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(MOCK_USER);

      await expect(service.create(createUserInput)).rejects.toThrow(
        new ValidationError('Email address already exists'),
      );
    });

    it('should throw ValidationError if password and confirmPassword do not match', async () => {
      const invalidInput = { ...createUserInput, confirmPassword: 'different' };
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);

      await expect(service.create(invalidInput)).rejects.toThrow(
        new ValidationError('Password and confirm password do not match'),
      );
    });
  });

  describe('getById', () => {
    it('should return user by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('user_123' as any);

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith('user_123');
      expect(result).toEqual(MOCK_USER);
    });

    it('should return user by id with specific fields', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_USER);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('user_123' as any, [
        'firstName',
        'lastName',
      ]);

      expect(mockSelect).toHaveBeenCalledWith(['firstName', 'lastName']);
      expect(result).toEqual(MOCK_USER);
    });
  });

  describe('getByEmail', () => {
    it('should return user by email', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.findOne.mockReturnValue({
        select: () => ({ exec: mockExec }),
      });

      const result = await service.getByEmail('test@example.com');

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
      });
      expect(result).toEqual(MOCK_USER);
    });
  });

  describe('list', () => {
    it('should return users list with filters', async () => {
      const filters = { first: 10, after: 'cursor123' };
      const mockConnection = {
        edges: [{ node: MOCK_USER }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
    });
  });

  describe('delete', () => {
    it('should delete user successfully for superadmin', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_USER }),
      }));
      MOCK_USER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(
        targetId as any,
        'superadmin',
        userId,
      );

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith(targetId);
      expect(MOCK_USER_MODEL.deleteOne).toHaveBeenCalledWith({ _id: targetId });
      expect(result).toBe(true);
    });

    it('should throw ValidationError when trying to delete own account', async () => {
      const userId = 'user_123';

      await expect(
        service.delete(userId as any, 'superadmin', userId),
      ).rejects.toThrow(
        new ValidationError('You cannot delete your own account'),
      );
    });

    it('should throw ForbiddenError when non-superadmin tries to delete user', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';

      await expect(
        service.delete(targetId as any, 'user', userId),
      ).rejects.toThrow(
        new ForbiddenError('You do not have permission to delete this user'),
      );
    });

    it('should delete user image from S3 when user has image', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';
      const userWithImage = {
        ...MOCK_USER,
        image: 'https://example.com/image.jpg',
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MOCK_USER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      mockS3Service.deleteFile.mockResolvedValue(undefined);

      const result = await service.delete(
        targetId as any,
        'superadmin',
        userId,
      );

      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'user',
        'image.jpg',
      );
      expect(result).toBe(true);
    });

    it('should handle S3 deletion error gracefully', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';
      const userWithImage = {
        ...MOCK_USER,
        image: 'https://example.com/image.jpg',
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      mockS3Service.deleteFile.mockRejectedValue(new Error('S3 error'));

      await expect(
        service.delete(targetId as any, 'superadmin', userId),
      ).rejects.toThrow('Failed to delete image from S3: S3 error');
    });
  });

  describe('update', () => {
    const updateUserInput: UpdateUserInput = {
      firstName: 'Updated',
      lastName: 'Name',
      emailAddress: 'updated@example.com',
      username: 'updateduser',
      image: null,
      imageBlurHash: null,
      updatedBy: 'user_456',
      role: 'user',
    };

    it('should update user successfully', async () => {
      const userId = 'user_123';
      mockS3Service.deleteFile.mockResolvedValue(undefined);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_USER }),
      }));
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue({
        ...MOCK_USER,
        ...updateUserInput,
      });

      const result = await service.update(updateUserInput, userId as any);

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith(userId);
      expect(MOCK_USER_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: userId },
        { ...updateUserInput },
        { new: true },
      );
      expect(result).toEqual({ ...MOCK_USER, ...updateUserInput });
    });

    it('should throw ResourceNotFoundError when user not found', async () => {
      const userId = 'user_456';
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.update(updateUserInput, userId as any),
      ).rejects.toThrow(new ResourceNotFoundError('User not found'));
    });

    it('should delete old image from S3 when image is updated', async () => {
      const userId = 'user_123';
      const userWithImage = {
        ...MOCK_USER,
        image: 'https://example.com/old.jpg',
      };
      const updateWithNewImage = {
        ...updateUserInput,
        image: 'https://example.com/new.jpg',
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue({
        ...userWithImage,
        ...updateWithNewImage,
      });
      mockS3Service.deleteFile.mockResolvedValue(undefined);

      const result = await service.update(updateWithNewImage, userId as any);

      expect(mockS3Service.deleteFile).toHaveBeenCalledWith('user', 'old.jpg');
      expect(result).toEqual({ ...userWithImage, ...updateWithNewImage });
    });
  });

  describe('countDocuments', () => {
    it('should count all documents when withImage is not provided', async () => {
      MOCK_USER_MODEL.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MOCK_USER_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should count documents with image when withImage is true', async () => {
      MOCK_USER_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments(true);

      expect(MOCK_USER_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(5);
    });
  });
});
