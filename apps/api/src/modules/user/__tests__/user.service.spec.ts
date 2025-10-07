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
  MOCK_CREATE_USER_INPUT,
  MOCK_IMAGE_URL,
  MOCK_NEW_IMAGE_URL,
  MOCK_OLD_IMAGE_URL,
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
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(null);
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create(MOCK_CREATE_USER_INPUT);

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledWith({
        emailAddress: 'test@example.com',
      });
      expect(MOCK_USER_MODEL).toHaveBeenCalledWith({
        ...MOCK_CREATE_USER_INPUT,
        password: 'hashedPassword',
        signedInVia: 'DEFAULT',
        createdBy: null,
      });
      expect(mockSave).toHaveBeenCalled();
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
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_USER }),
      }));
      MOCK_USER_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);

      const result = await service.delete(
        targetId as any,
        'test@example.com',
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
      ).rejects.toThrow('Failed to delete image from S3: S3 error');
    });
  });

  describe('update', () => {
    it('should update user successfully', async () => {
      const userId = 'user_123';
      mockS3Service.deleteFile.mockResolvedValue(undefined);
      MOCK_USER_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_USER }),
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
      expect(MOCK_USER_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: userId },
        { ...MOCK_UPDATE_USER_INPUT },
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

    it('should delete old image from S3 when image is updated', async () => {
      const userId = 'user_123';
      const userWithImage = {
        ...MOCK_USER,
        image: MOCK_OLD_IMAGE_URL,
        toObject: jest.fn().mockReturnValue({
          ...MOCK_USER,
          image: MOCK_OLD_IMAGE_URL,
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

  describe('generateUniqueUsername', () => {
    it('should generate unique username with email-based generation', async () => {
      MOCK_USER_MODEL.findOne.mockResolvedValue(null); // No existing user
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined, // Let it generate automatically
      });

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalled();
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

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(3);
      expect(result).toBeDefined();
    });

    it('should use timestamp-based fallback when all attempts fail', async () => {
      // Mock email check first (no existing user with email)
      MOCK_USER_MODEL.findOne
        .mockResolvedValueOnce(null) // Email check - no existing user
        .mockResolvedValue(MOCK_USER); // All username attempts find existing users
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have tried multiple times (1 email check + 10 username attempts + 5 fallback attempts + 3 final attempts)
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(19);
      expect(result).toBeDefined();
    });

    it('should use random suffix fallback when timestamp-based fails', async () => {
      // Mock email check first (no existing user with email)
      MOCK_USER_MODEL.findOne
        .mockResolvedValueOnce(null) // Email check - no existing user
        .mockResolvedValue(MOCK_USER); // All username attempts find existing users
      MOCK_CONFIG_SERVICE.get.mockReturnValue('10');
      const mockSave = jest.fn().mockResolvedValue(MOCK_USER);
      MOCK_USER_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have tried multiple times including fallback attempts (1 email check + 10 username attempts + 5 fallback attempts + 3 final attempts)
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(19);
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

      const result = await service.create({
        ...MOCK_CREATE_USER_INPUT,
        username: undefined,
      });

      // Should have tried all attempts including final fallback
      expect(MOCK_USER_MODEL.findOne).toHaveBeenCalledTimes(19);
      expect(result).toBeDefined();
    });
  });
});
