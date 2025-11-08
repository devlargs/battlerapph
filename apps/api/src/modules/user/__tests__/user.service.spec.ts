import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import {
  FileOperationError,
  ForbiddenError,
  ResourceNotFoundError,
  ValidationError,
} from 'src/types/errors';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CREATE_USER_INPUT,
  MOCK_IMAGE_URL,
  MOCK_NEW_IMAGE_URL,
  MOCK_ROLE_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_UPDATE_USER_INPUT,
  MOCK_USER,
  MOCK_USER_MODEL,
} from '../../../mocks';
import { RoleService } from '../../common/role/role.service';
import { S3Service } from '../../s3/s3.service';
import { User } from '../user.model';
import { UserService } from '../user.service';

// Mock bcrypt module
const mockBcryptHash = jest.fn();
const mockBcryptCompare = jest.fn();

jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    hash: (...args: any[]) => mockBcryptHash(...args),
    compare: (...args: any[]) => mockBcryptCompare(...args),
  },
}));

jest.mock('src/utils/paginateList', () => ({
  paginateList: jest.fn().mockResolvedValue({
    edges: [{ node: MOCK_USER }],
    pageInfo: { hasNextPage: false, hasPreviousPage: false },
    totalCount: 1,
  }),
}));

jest.mock('src/utils/generateUsername', () => ({
  generateUniqueUsername: jest.fn().mockReturnValue('generatedusername123'),
}));

describe('UserService', () => {
  let service: UserService;
  let mockS3Service: any;
  let mockHttpService: any;

  beforeEach(async () => {
    mockS3Service = MOCK_S3_SERVICE;
    mockHttpService = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      patch: jest.fn(),
      request: jest.fn(),
    };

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
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);

    // Clear mocks manually (don't clear bcrypt mocks)
    MOCK_USER_MODEL.findOne.mockClear();
    MOCK_USER_MODEL.findById.mockClear();
    MOCK_USER_MODEL.findOneAndUpdate.mockClear();
    MOCK_USER_MODEL.deleteOne.mockClear();
    MOCK_USER_MODEL.updateOne.mockClear();
    MOCK_USER_MODEL.countDocuments.mockClear();
    MOCK_USER_MODEL.mockClear();
    MOCK_CONFIG_SERVICE.get.mockClear();
    MOCK_S3_SERVICE.uploadFile.mockClear();
    MOCK_S3_SERVICE.deleteFile.mockClear();
    MOCK_ROLE_SERVICE.isSuperAdmin.mockClear();
    mockHttpService.get.mockClear();
    mockHttpService.post.mockClear();
    mockHttpService.put.mockClear();
    mockHttpService.delete.mockClear();
    mockHttpService.patch.mockClear();
    mockHttpService.request.mockClear();

    // Set default bcrypt mock implementations
    mockBcryptHash.mockClear();
    mockBcryptHash.mockResolvedValue('hashedPassword');
    mockBcryptCompare.mockClear();
    mockBcryptCompare.mockResolvedValue(true);
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.create(MOCK_CREATE_USER_INPUT);

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
      });
      expect(MOCK_USER_MODEL).toHaveBeenCalledWith({
        ...MOCK_CREATE_USER_INPUT,
        password: 'hashedPassword',
        username: 'johndoe', // Username is provided in input
        signedInVia: 'DEFAULT',
        createdBy: null,
      });
      expect(mockSave).toHaveBeenCalled();
      expect(MOCK_USER_MODEL.updateOne).toHaveBeenCalledWith(
        { _id: MOCK_USER._id },
        { $set: { createdBy: MOCK_USER._id } },
      );
      expect(result).toEqual(MOCK_USER);
    });

    it('should throw ValidationError if email already exists', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(MOCK_USER);

      await expect(service.create(MOCK_CREATE_USER_INPUT)).rejects.toThrow(
        new ValidationError('Email address already exists'),
      );
    });

    it('should throw ValidationError if password and confirmPassword do not match', async () => {
      const invalidInput = {
        ...MOCK_CREATE_USER_INPUT,
        confirmPassword: 'different',
      };
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);

      await expect(service.create(invalidInput)).rejects.toThrow(
        new ValidationError('Password and confirm password do not match'),
      );
    });
  });

  describe('getById', () => {
    it('should return user by id', async () => {
      const mockUserWithToObject = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('user_123' as any);

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith('user_123');
      expect(mockUserWithToObject.toObject).toHaveBeenCalled();
      expect(result).toEqual(MOCK_USER);
    });

    it('should return user by id with specific fields', async () => {
      const mockUserWithToObject = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('user_123' as any, [
        'firstName',
        'lastName',
      ]);

      expect(mockSelect).toHaveBeenCalledWith(['firstName', 'lastName']);
      expect(mockUserWithToObject.toObject).toHaveBeenCalled();
      expect(result).toEqual(MOCK_USER);
    });

    it('should transform image field to CloudFront URL when user has image', async () => {
      const userWithImage = {
        ...MOCK_USER,
        image: 'development/user/profile-image-3231--w=96--h=96.jpg',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: 'development/user/profile-image-3231--w=96--h=96.jpg',
        }),
      };
      const mockExec = jest.fn().mockResolvedValue(userWithImage);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_CONFIG_SERVICE.get.mockReturnValue('https://cdn.example.com');

      const result = await service.getById('user_123' as any);

      expect(result.image).toBe(
        'https://cdn.example.com/development/user/profile-image-3231--w=96--h=96.jpg',
      );
    });

    it('should not transform image field when user has no image', async () => {
      const userWithoutImage = {
        ...MOCK_USER,
        image: null,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: null,
        }),
      };
      const mockExec = jest.fn().mockResolvedValue(userWithoutImage);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('user_123' as any);

      expect(userWithoutImage.toObject).toHaveBeenCalled();
      expect(result.image).toBeNull();
    });

    it('should not mutate the original Mongoose document when transforming image', async () => {
      const userWithImage = {
        ...MOCK_USER,
        image: 'development/user/profile-image-3231--w=96--h=96.jpg',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: 'development/user/profile-image-3231--w=96--h=96.jpg',
        }),
      };
      const mockExec = jest.fn().mockResolvedValue(userWithImage);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_CONFIG_SERVICE.get.mockReturnValue('https://cdn.example.com');

      const result = await service.getById('user_123' as any);

      // Verify the original document's image was not mutated
      expect(userWithImage.image).toBe(
        'development/user/profile-image-3231--w=96--h=96.jpg',
      );
      // Verify the returned object has the transformed image
      expect(result.image).toBe(
        'https://cdn.example.com/development/user/profile-image-3231--w=96--h=96.jpg',
      );
      // Verify toObject was called to create a copy
      expect(userWithImage.toObject).toHaveBeenCalled();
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
      const mockUserWithToObject = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_USER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);

      const result = await service.delete(
        targetId as any,
        'test@example.com',
        userId,
      );

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith(targetId);
      expect(mockExec).toHaveBeenCalled();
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
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(false);

      await expect(
        service.delete(targetId as any, 'test@example.com', userId),
      ).rejects.toThrow(
        new ForbiddenError('You do not have permission to delete this user'),
      );
    });

    it('should delete user image from S3 when user has image', async () => {
      const userId = 'user_123';
      const targetId = 'user_456';
      const userWithImage = {
        ...MOCK_USER,
        image: MOCK_IMAGE_URL,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: MOCK_IMAGE_URL,
        }),
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MOCK_USER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);
      mockS3Service.deleteFile.mockResolvedValue(undefined);

      const result = await service.delete(
        targetId as any,
        'test@example.com',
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
        image: MOCK_IMAGE_URL,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: MOCK_IMAGE_URL,
        }),
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);
      mockS3Service.deleteFile.mockRejectedValue(new Error('S3 error'));

      await expect(
        service.delete(targetId as any, 'test@example.com', userId),
      ).rejects.toThrow(
        new FileOperationError('Failed to delete image from S3: S3 error'),
      );
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const userId = 'user_123';
      const currentUser = {
        ...MOCK_USER,
        username: 'oldusername',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          username: 'oldusername',
        }),
      };
      mockS3Service.deleteFile.mockResolvedValue(undefined);
      const mockExec = jest.fn().mockResolvedValue(currentUser);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null); // No existing user with same username
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue({
        ...MOCK_USER,
        ...MOCK_UPDATE_USER_INPUT,
      });

      const result = await service.update(
        MOCK_UPDATE_USER_INPUT,
        userId as any,
      );

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith(userId);
      expect(mockExec).toHaveBeenCalled();
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        username: MOCK_UPDATE_USER_INPUT.username,
        _id: { $ne: userId },
      });
      expect(MOCK_USER_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: userId },
        MOCK_UPDATE_USER_INPUT,
        { new: true },
      );
      expect(result).toEqual({ ...MOCK_USER, ...MOCK_UPDATE_USER_INPUT });
    });

    it('should throw ResourceNotFoundError when user not found', async () => {
      const userId = 'user_456';
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.update(MOCK_UPDATE_USER_INPUT, userId as any),
      ).rejects.toThrow(new ResourceNotFoundError('User not found'));
    });

    it('should throw ValidationError when username already exists', async () => {
      const userId = 'user_123';
      const currentUser = {
        ...MOCK_USER,
        username: 'oldusername',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          username: 'oldusername',
        }),
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => currentUser }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(MOCK_USER); // Username already exists

      await expect(
        service.update(MOCK_UPDATE_USER_INPUT, userId as any),
      ).rejects.toThrow(new ValidationError('Username already exists'));
    });

    it('should delete old image from S3 when image is updated', async () => {
      const userId = 'user_123';
      const userWithImage = {
        ...MOCK_USER,
        image: 'development/user/old-image.jpg', // S3 path without CloudFront
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: 'development/user/old-image.jpg',
        }),
      };
      const updateWithNewImage = {
        ...MOCK_UPDATE_USER_INPUT,
        image: MOCK_NEW_IMAGE_URL,
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null); // No existing user with same username
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue({
        ...userWithImage,
        ...updateWithNewImage,
      });
      mockS3Service.deleteFile.mockResolvedValue(undefined);

      const result = await service.update(updateWithNewImage, userId as any);

      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'user',
        'old-image.jpg',
      );
      expect(result).toEqual({ ...userWithImage, ...updateWithNewImage });
    });

    it('should throw FileOperationError when S3 deletion fails during update', async () => {
      const userId = 'user_123';
      const userWithImage = {
        ...MOCK_USER,
        image: 'development/user/old-image.jpg',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: 'development/user/old-image.jpg',
        }),
      };
      const updateWithNewImage = {
        ...MOCK_UPDATE_USER_INPUT,
        image: MOCK_NEW_IMAGE_URL,
      };
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => userWithImage }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null); // No existing user with same username
      mockS3Service.deleteFile.mockRejectedValue(new Error('S3 delete error'));

      await expect(
        service.update(updateWithNewImage, userId as any),
      ).rejects.toThrow(
        new FileOperationError(
          'Failed to delete old image from S3: S3 delete error',
        ),
      );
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

  describe('generateUniqueUsername', () => {
    it('should generate unique username when not provided', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(null); // No existing user with email
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined, // Let it generate automatically
      });

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
      });
      expect(MOCK_USER_MODEL).toHaveBeenCalledWith({
        ...MOCK_CREATE_USER_INPUT,
        username: 'generatedusername123', // Generated username
        password: 'hashedPassword',
        signedInVia: 'DEFAULT',
        createdBy: null,
      });
      expect(result).toBeDefined();
    });

    it('should handle username collision and retry with different username', async () => {
      // Mock email check first (no existing user with email)
      MOCK_USER_MODEL.findOne
        .mockResolvedValueOnce(null) // Email check - no existing user
        .mockResolvedValueOnce(MOCK_USER) // First username collision
        .mockResolvedValueOnce(null); // Second username attempt succeeds
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have called findOne for email check and username collision checks
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(3);
      expect(result).toBeDefined();
    });

    it('should use timestamp-based fallback when all attempts fail', async () => {
      // Mock email check first (no existing user with email)
      // Then mock 10 username collisions, then success on first fallback attempt
      const mockResponses = [
        null, // Email check - no existing user
        ...Array(10).fill(MOCK_USER), // 10 username collisions
        null, // First fallback attempt succeeds
      ];
      MOCK_USER_MODEL.findOne.mockImplementation(() => {
        const response = mockResponses.shift();
        return Promise.resolve(response);
      });
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have tried: 1 email check + 10 username attempts + 1 successful fallback
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(12);
      expect(result).toBeDefined();
    });

    it('should use random suffix fallback when timestamp-based fails', async () => {
      // Mock email check first (no existing user with email)
      // Then 10 username collisions, then 5 fallback collisions, then success on first final attempt
      const mockResponses = [
        null, // Email check - no existing user
        ...Array(10).fill(MOCK_USER), // 10 username collisions
        ...Array(5).fill(MOCK_USER), // 5 fallback collisions
        null, // First final attempt succeeds
      ];
      MOCK_USER_MODEL.findOne.mockImplementation(() => {
        const response = mockResponses.shift();
        return Promise.resolve(response);
      });
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have tried: 1 email check + 10 username attempts + 5 fallback attempts + 1 successful final attempt
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(17);
      expect(result).toBeDefined();
    });

    it('should use final fallback with timestamp and random suffix when all uniqueness checks fail', async () => {
      // Mock email check first (no existing user with email)
      MOCK_USER_MODEL.findOne
        .mockResolvedValueOnce(null) // Email check - no existing user
        .mockResolvedValue(MOCK_USER); // All username attempts find existing users
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have tried all attempts including final fallback
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(19);
      expect(result).toBeDefined();
    });
  });

  describe('createFromAuthProvider', () => {
    it('should create a new user from auth provider', async () => {
      const input = {
        emailAddress: 'google@example.com',
        firstName: 'Google',
        lastName: 'User',
        image: 'https://example.com/image.jpg',
        signedInVia: 'GOOGLE' as any,
        ipAddress: '192.168.1.1',
      };

      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue({
        ...MOCK_USER,
        _id: 'newuser123',
      });
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });
      const mockUserWithToObject = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.createFromAuthProvider(input);

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: input.emailAddress,
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should return existing user if email already exists', async () => {
      const input = {
        emailAddress: 'existing@example.com',
        signedInVia: 'GOOGLE' as any,
      };

      MOCK_USER_MODEL.findOne.mockResolvedValue(MOCK_USER);

      const result = await service.createFromAuthProvider(input);

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: input.emailAddress,
      });
      expect(result).toEqual(MOCK_USER);
    });

    it('should handle image processing failure gracefully', async () => {
      const input = {
        emailAddress: 'google@example.com',
        firstName: 'Google',
        lastName: 'User',
        image: 'https://invalid-image-url.com/image.jpg',
        signedInVia: 'GOOGLE' as any,
      };

      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue({
        ...MOCK_USER,
        _id: 'newuser123',
      });
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });
      const mockUserWithToObject = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await service.createFromAuthProvider(input);

      expect(result).toBeDefined();
      consoleErrorSpy.mockRestore();
    });

    it('should successfully process and upload image', async () => {
      const input = {
        emailAddress: 'google@example.com',
        firstName: 'Google',
        lastName: 'User',
        image: 'https://example.com/image.jpg',
        signedInVia: 'GOOGLE' as any,
      };

      const mockImageFile = {
        buffer: Buffer.from('test'),
        originalname: 'test.jpg',
      };

      const mockGetImageFile = jest.fn().mockResolvedValue(mockImageFile);
      const mockGenerateHashBlur = jest.fn().mockResolvedValue('hashblur123');

      // Mock the getImageFile and generateHashBlur functions
      jest.mock('src/utils/getImageFile', () => ({
        getImageFile: mockGetImageFile,
      }));
      jest.mock('src/utils/generateHashBlur', () => ({
        generateHashBlur: mockGenerateHashBlur,
      }));

      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue({
        ...MOCK_USER,
        _id: 'newuser123',
      });
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const mockUploadResult = {
        image: 'uploaded-image.jpg',
        imageBlurHash: 'hashblur123',
      };
      mockS3Service.uploadFile.mockResolvedValue(mockUploadResult);

      const mockUserWithToObject = {
        ...MOCK_USER,
        image: mockUploadResult.image,
        imageBlurHash: mockUploadResult.imageBlurHash,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: mockUploadResult.image,
          imageBlurHash: mockUploadResult.imageBlurHash,
        }),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.createFromAuthProvider(input);

      expect(result).toBeDefined();
    });
  });

  describe('createSelfRegisteredUser', () => {
    it('should create a self-registered user successfully', async () => {
      const input = {
        emailAddress: 'self@example.com',
        firstName: 'Self',
        lastName: 'Registered',
        password: 'hashedPassword',
        username: 'selfuser',
        ipAddress: '192.168.1.1',
      };

      const mockSave = jest.fn().mockResolvedValue({
        ...MOCK_USER,
        _id: 'selfuser123',
      });
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });
      const mockUserWithToObject = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };
      const mockExec = jest.fn().mockResolvedValue(mockUserWithToObject);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.createSelfRegisteredUser(input);

      expect(MOCK_USER_MODEL).toHaveBeenCalledWith(
        expect.objectContaining({
          emailAddress: input.emailAddress,
          firstName: input.firstName,
          lastName: input.lastName,
          username: input.username,
          password: input.password,
          signedInVia: 'GOOGLE',
          emailVerified: false,
        }),
      );
      expect(mockSave).toHaveBeenCalled();
      expect(MOCK_USER_MODEL.updateOne).toHaveBeenCalledWith(
        { _id: 'selfuser123' },
        {
          $set: {
            signedInVia: 'DEFAULT',
            createdBy: 'selfuser123',
          },
        },
      );
      expect(result).toBeDefined();
    });
  });

  describe('getByUsername', () => {
    it('should return user by username', async () => {
      const username = 'johndoe';
      const mockExec = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.findOne.mockReturnValue({ exec: mockExec });

      const result = await service.getByUsername(username);

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({ username });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_USER);
    });
  });

  describe('updateUserInformation', () => {
    it('should update user information successfully', async () => {
      const userId = 'user_123';
      const input = {
        firstName: 'Updated',
        lastName: 'Name',
        emailAddress: 'updated@example.com',
        username: 'updatedusername',
      };

      const currentUser = {
        ...MOCK_USER,
        emailAddress: 'old@example.com',
        username: 'oldusername',
        image: '',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          emailAddress: 'old@example.com',
          username: 'oldusername',
          image: '',
        }),
      };

      const mockExec = jest.fn().mockResolvedValue(currentUser);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);

      const updatedUserDoc = {
        ...MOCK_USER,
        ...input,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          ...input,
        }),
      };
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue(updatedUserDoc);

      const result = await service.updateUserInformation(userId, input);

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith(userId);
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: input.emailAddress,
        _id: { $ne: userId },
      });
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        username: input.username,
        _id: { $ne: userId },
      });
      expect(MOCK_USER_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: userId },
        expect.objectContaining({
          firstName: input.firstName,
          lastName: input.lastName,
          emailAddress: input.emailAddress,
          username: input.username,
        }),
        { new: true },
      );
      expect(result).toBeDefined();
    });

    it('should throw ResourceNotFoundError when user not found', async () => {
      const userId = 'nonexistent';
      const input = {
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'test@example.com',
        username: 'testuser',
      };

      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.updateUserInformation(userId, input),
      ).rejects.toThrow(new ResourceNotFoundError('User not found'));
    });

    it('should throw ValidationError when email already exists', async () => {
      const userId = 'user_123';
      const input = {
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'existing@example.com',
        username: 'testuser',
      };

      const currentUser = {
        ...MOCK_USER,
        emailAddress: 'old@example.com',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          emailAddress: 'old@example.com',
        }),
      };

      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => currentUser }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(MOCK_USER);

      await expect(
        service.updateUserInformation(userId, input),
      ).rejects.toThrow(new ValidationError('Email address already exists'));
    });

    it('should throw ValidationError when username already exists', async () => {
      const userId = 'user_123';
      const input = {
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'new@example.com',
        username: 'existingusername',
      };

      const currentUser = {
        ...MOCK_USER,
        emailAddress: 'old@example.com',
        username: 'oldusername',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          emailAddress: 'old@example.com',
          username: 'oldusername',
        }),
      };

      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => currentUser }),
      }));
      MOCK_USER_MODEL.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(MOCK_USER);

      await expect(
        service.updateUserInformation(userId, input),
      ).rejects.toThrow(new ValidationError('Username already exists'));
    });

    it('should handle image upload and delete old image', async () => {
      const userId = 'user_123';
      const mockImage = {
        buffer: Buffer.from('test'),
        originalname: 'test.jpg',
      } as Express.Multer.File;
      const input = {
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'test@example.com',
        username: 'testuser',
        image: mockImage,
      };

      const currentUser = {
        ...MOCK_USER,
        image: 'https://cdn.example.com/old-image.jpg',
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: 'https://cdn.example.com/old-image.jpg',
        }),
      };

      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => currentUser }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);

      const mockUploadResult = {
        image: 'new-image.jpg',
        imageBlurHash: 'newblur',
      };
      mockS3Service.uploadFile.mockResolvedValue(mockUploadResult);
      mockS3Service.deleteFile.mockResolvedValue(undefined);

      const updatedUserDoc = {
        ...MOCK_USER,
        ...input,
        image: mockUploadResult.image,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          ...input,
          image: mockUploadResult.image,
        }),
      };
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue(updatedUserDoc);

      const result = await service.updateUserInformation(userId, input);

      expect(mockS3Service.deleteFile).toHaveBeenCalledWith(
        'user',
        'old-image.jpg',
      );
      expect(mockS3Service.uploadFile).toHaveBeenCalledWith(
        mockImage,
        'user',
        'profile-image',
      );
      expect(result).toBeDefined();
    });

    it('should throw FileOperationError when image upload fails', async () => {
      const userId = 'user_123';
      const mockImage = {
        buffer: Buffer.from('test'),
        originalname: 'test.jpg',
      } as Express.Multer.File;
      const input = {
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'test@example.com',
        username: 'testuser',
        image: mockImage,
      };

      const currentUser = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };

      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => currentUser }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);

      mockS3Service.uploadFile.mockRejectedValue(new Error('Upload failed'));

      await expect(
        service.updateUserInformation(userId, input),
      ).rejects.toThrow(
        new FileOperationError('Failed to upload image: Upload failed'),
      );
    });

    it('should throw ResourceNotFoundError when update returns null', async () => {
      const userId = 'user_123';
      const input = {
        firstName: 'Test',
        lastName: 'User',
        emailAddress: 'test@example.com',
        username: 'testuser',
      };

      const currentUser = {
        ...MOCK_USER,
        toObject: jest.fn().mockReturnValue(MOCK_USER),
      };

      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => currentUser }),
      }));
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_USER_MODEL.findOneAndUpdate.mockResolvedValue(null);

      await expect(
        service.updateUserInformation(userId, input),
      ).rejects.toThrow(new ResourceNotFoundError('User not found'));
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const userId = 'user_123';
      const currentPassword = 'oldPassword';
      const newPassword = 'newPassword';

      const mockUser = {
        _id: userId,
        password: 'hashedOldPassword',
      };

      const mockSelect = jest.fn().mockResolvedValue(mockUser);
      MOCK_USER_MODEL.findById.mockReturnValue({ select: mockSelect });
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      MOCK_USER_MODEL.updateOne.mockResolvedValue({
        acknowledged: true,
        modifiedCount: 1,
      });

      const result = await service.changePassword(
        userId,
        currentPassword,
        newPassword,
      );

      expect(MOCK_USER_MODEL.findById).toHaveBeenCalledWith(userId);
      expect(mockSelect).toHaveBeenCalledWith('password');
      expect(MOCK_USER_MODEL.updateOne).toHaveBeenCalledWith(
        { _id: userId },
        { $set: { password: 'hashedPassword' } },
      );
      expect(result).toBe(true);
    });

    it('should throw ResourceNotFoundError when user not found', async () => {
      const userId = 'nonexistent';
      const currentPassword = 'oldPassword';
      const newPassword = 'newPassword';

      const mockSelect = jest.fn().mockResolvedValue(null);
      MOCK_USER_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.changePassword(userId, currentPassword, newPassword),
      ).rejects.toThrow(new ResourceNotFoundError('User not found'));
    });

    it('should throw ValidationError when current password is incorrect', async () => {
      const userId = 'user_123';
      const currentPassword = 'wrongPassword';
      const newPassword = 'newPassword';

      const mockUser = {
        _id: userId,
        password: 'hashedOldPassword',
      };

      const mockSelect = jest.fn().mockResolvedValue(mockUser);
      MOCK_USER_MODEL.findById.mockReturnValue({ select: mockSelect });

      // Override bcrypt compare to return false for this test using spy
      const compareSpy = jest
        .spyOn(bcrypt as any, 'compare')
        .mockResolvedValueOnce(false);

      await expect(
        service.changePassword(userId, currentPassword, newPassword),
      ).rejects.toThrow(new ValidationError('Current password is incorrect'));

      // Verify that compare was actually called
      expect(compareSpy).toHaveBeenCalledWith(
        currentPassword,
        mockUser.password,
      );
    });
  });
});
