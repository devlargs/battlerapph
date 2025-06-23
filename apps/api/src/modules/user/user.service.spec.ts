import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import {
  FileOperationError,
  ForbiddenError,
  ResourceNotFoundError,
  ValidationError,
} from 'src/types/errors';
import { S3Service } from '../s3/s3.service';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { User } from './user.model';
import { UserService } from './user.service';

// Mock bcrypt
jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    hash: jest.fn().mockResolvedValue('hashedPassword'),
  },
}));

describe('UserService', () => {
  let service: UserService;

  // Mock constructor function with static methods
  const MockUserModel = jest.fn().mockImplementation(() => ({
    save: jest.fn().mockResolvedValue(mockUser),
  })) as any;

  // Attach static methods to the constructor
  MockUserModel.findOne = jest.fn();
  MockUserModel.findById = jest.fn();
  MockUserModel.deleteOne = jest.fn();
  MockUserModel.findOneAndUpdate = jest.fn();
  MockUserModel.countDocuments = jest.fn();

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockS3Service = {
    deleteFile: jest.fn(),
  };

  const mockUser = {
    _id: 'user_123',
    emailAddress: 'test@example.com',
    password: 'hashedPassword',
    firstName: 'John',
    lastName: 'Doe',
    role: 'user',
    username: 'johndoe',
    image: 'https://example.com/image.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getModelToken(User.name),
          useValue: MockUserModel,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);

    // Reset all mocks
    jest.clearAllMocks();
    // Default findById mock for all tests
    MockUserModel.findById.mockImplementation(() => ({
      select: () => ({ exec: async () => mockUser }),
    }));
  });

  describe('create', () => {
    const createUserInput: CreateUserInput = {
      emailAddress: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      firstName: 'John',
      lastName: 'Doe',
      username: 'johndoe',
      role: 'user',
      image: null,
      imageBlurHash: null,
      createdBy: null,
    };

    it('should create a new user successfully', async () => {
      MockUserModel.findOne.mockResolvedValue(null);
      mockConfigService.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(mockUser);
      MockUserModel.mockReturnValue({ save: mockSave });

      const result = await service.create(createUserInput);

      expect(MockUserModel.findOne).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
      });
      expect(bcrypt.default.hash).toHaveBeenCalledWith('password123', 10);
      expect(MockUserModel).toHaveBeenCalledWith({
        ...createUserInput,
        password: 'hashedPassword',
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should throw ValidationError if email already exists', async () => {
      MockUserModel.findOne.mockResolvedValue(mockUser);

      await expect(service.create(createUserInput)).rejects.toThrow(
        new ValidationError('Email address already exists'),
      );
    });

    it('should throw ValidationError if password and confirmPassword do not match', async () => {
      const invalidInput = { ...createUserInput, confirmPassword: 'different' };
      MockUserModel.findOne.mockResolvedValue(null);

      await expect(service.create(invalidInput)).rejects.toThrow(
        new ValidationError('Password and confirm password do not match'),
      );
    });
  });

  describe('getById', () => {
    it('should return user by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(mockUser);
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('user_123' as any);

      expect(MockUserModel.findById).toHaveBeenCalledWith('user_123');
      expect(result).toEqual(mockUser);
    });

    it('should return user by id with specific fields', async () => {
      const mockExec = jest.fn().mockResolvedValue(mockUser);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MockUserModel.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('user_123' as any, ['emailAddress']);

      expect(mockSelect).toHaveBeenCalledWith(['emailAddress']);
      expect(result).toEqual(mockUser);
    });
  });

  describe('getByEmail', () => {
    it('should return user by email address', async () => {
      const mockExec = jest.fn().mockResolvedValue(mockUser);
      MockUserModel.findOne.mockReturnValue({
        select: jest.fn().mockReturnValue({ exec: mockExec }),
      });

      const result = await service.getByEmail('test@example.com');

      expect(MockUserModel.findOne).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
      });
      expect(result).toEqual(mockUser);
    });
  });

  describe('delete', () => {
    it('should delete user successfully for superadmin', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => mockUser }),
      }));
      MockUserModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(
        targetId as any,
        'superadmin',
        userId,
      );

      expect(MockUserModel.findById).toHaveBeenCalledWith(targetId);
      expect(MockUserModel.deleteOne).toHaveBeenCalledWith({ _id: targetId });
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
        ...mockUser,
        image: 'https://example.com/image.jpg',
      };
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MockUserModel.deleteOne.mockResolvedValue({ deletedCount: 1 });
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

    it('should throw FileOperationError when S3 deletion fails', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';
      const userWithImage = {
        ...mockUser,
        image: 'https://example.com/image.jpg',
      };
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      mockS3Service.deleteFile.mockRejectedValue(new Error('S3 error'));

      await expect(
        service.delete(targetId as any, 'superadmin', userId),
      ).rejects.toThrow(FileOperationError);
    });
  });

  describe('update', () => {
    const updateUserInput: UpdateUserInput = {
      firstName: 'Jane',
      lastName: 'Smith',
      emailAddress: 'jane@example.com',
      username: null,
      image: null,
      imageBlurHash: null,
      role: 'user',
    };

    it('should update user successfully', async () => {
      const userId = 'user_123';
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => mockUser }),
      }));
      MockUserModel.findOneAndUpdate.mockResolvedValue({
        ...mockUser,
        ...updateUserInput,
      });
      mockS3Service.deleteFile.mockResolvedValue(undefined);

      const result = await service.update(updateUserInput, userId as any);

      expect(MockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(MockUserModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: userId },
        { ...updateUserInput },
        { new: true },
      );
      expect(result).toEqual({ ...mockUser, ...updateUserInput });
    });

    it('should throw ResourceNotFoundError when user not found', async () => {
      const userId = 'user_123';
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.update(updateUserInput, userId as any),
      ).rejects.toThrow(new ResourceNotFoundError('User not found'));
    });

    it('should delete old image from S3 when image is updated', async () => {
      const userId = 'user_123';
      const userWithImage = {
        ...mockUser,
        image: 'https://example.com/old.jpg',
      };
      const updateWithNewImage = {
        ...updateUserInput,
        image: 'https://example.com/new.jpg',
      };
      MockUserModel.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MockUserModel.findOneAndUpdate.mockResolvedValue({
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
      MockUserModel.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MockUserModel.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should count documents with image when withImage is true', async () => {
      MockUserModel.countDocuments.mockResolvedValue(5);
      const result = await service.countDocuments(true);

      expect(MockUserModel.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(5);
    });
  });
});
