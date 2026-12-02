import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_USER_INPUT,
  MOCK_IDS,
  MOCK_ROLE_SERVICE,
  MOCK_UPDATE_USER_INPUT,
  MOCK_USER,
  MOCK_USER_SERVICE,
} from '../../../mocks';
import { RoleService } from '../../common/role/role.service';
import { UserResolver } from '../user.resolver';
import { UserService } from '../user.service';

describe('UserResolver', () => {
  let resolver: UserResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserResolver,
        {
          provide: UserService,
          useValue: MOCK_USER_SERVICE,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<UserResolver>(UserResolver);

    jest.clearAllMocks();
  });

  describe('user', () => {
    it('should return a user by id', async () => {
      const userId = MOCK_IDS.USER_ID;
      MOCK_USER_SERVICE.getById.mockResolvedValue(MOCK_USER);

      const result = await resolver.user(userId as any);

      expect(MOCK_USER_SERVICE.getById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(MOCK_USER);
    });

    it('should return null when user not found', async () => {
      const userId = MOCK_IDS.USER_ID_2;
      MOCK_USER_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.user(userId as any);

      expect(MOCK_USER_SERVICE.getById).toHaveBeenCalledWith(userId);
      expect(result).toBeNull();
    });
  });

  describe('users', () => {
    it('should return users list with filters', async () => {
      const filters = { first: 10, after: 'cursor123' };
      const mockConnection = {
        edges: [{ node: MOCK_USER }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_USER_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.users(filters);

      expect(MOCK_USER_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return users list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_USER }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_USER_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.users();

      expect(MOCK_USER_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const createdUser = { ...MOCK_USER, ...MOCK_CREATE_USER_INPUT };
      MOCK_USER_SERVICE.create.mockResolvedValue(createdUser);

      const result = await resolver.createUser(
        MOCK_CREATE_USER_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_USER_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_USER_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdUser);
    });
  });

  describe('deleteUser', () => {
    it('should delete a user successfully', async () => {
      const userId = MOCK_IDS.USER_ID_2;
      MOCK_USER_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteUser(userId as any, MOCK_CONTEXT);

      expect(MOCK_USER_SERVICE.delete).toHaveBeenCalledWith(
        userId,
        'user',
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(true);
    });

    it('should return false when user deletion fails', async () => {
      const userId = MOCK_IDS.USER_ID_2;
      MOCK_USER_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteUser(userId as any, MOCK_CONTEXT);

      expect(MOCK_USER_SERVICE.delete).toHaveBeenCalledWith(
        userId,
        'user',
        MOCK_IDS.USER_ID,
      );
      expect(result).toBe(false);
    });
  });

  describe('updateUser', () => {
    it('should update a user successfully', async () => {
      const userId = MOCK_IDS.USER_ID;
      const updatedUser = { ...MOCK_USER, ...MOCK_UPDATE_USER_INPUT };
      MOCK_USER_SERVICE.update.mockResolvedValue(updatedUser);

      const result = await resolver.updateUser(
        MOCK_UPDATE_USER_INPUT,
        userId as any,
        MOCK_CONTEXT,
      );

      expect(MOCK_USER_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_USER_INPUT, updatedBy: MOCK_IDS.USER_ID },
        userId,
      );
      expect(result).toEqual(updatedUser);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const userDocument = {
        ...MOCK_USER,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(userDocument as any);

      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const userDocument = {
        ...MOCK_USER,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(userDocument as any);

      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: MOCK_IDS.USER_ID_2, firstName: 'Updater' };
      const userDocument = {
        ...MOCK_USER,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(userDocument as any);

      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const userDocument = {
        ...MOCK_USER,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(userDocument as any);

      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('getUserRole', () => {
    it('should return user role', async () => {
      const userId = 'user123';
      MOCK_ROLE_SERVICE.getUserRoleByEmail.mockResolvedValue('admin');

      const result = await resolver.getUserRole(userId as any, MOCK_CONTEXT);

      expect(MOCK_ROLE_SERVICE.getUserRoleByEmail).toHaveBeenCalledWith('user');
      expect(result).toEqual({ role: 'admin' });
    });

    it('should return user role for regular user', async () => {
      const userId = 'user123';
      MOCK_ROLE_SERVICE.getUserRoleByEmail.mockResolvedValue('user');

      const result = await resolver.getUserRole(userId as any, MOCK_CONTEXT);

      expect(result).toEqual({ role: 'user' });
    });
  });

  describe('image', () => {
    it('should resolve image URL', () => {
      const userDocument = {
        ...MOCK_USER,
        image: 'development/user/profile-image-123.jpg',
      };

      MOCK_CONFIG_SERVICE.get.mockReturnValue('https://cdn.example.com');

      const result = resolver.image(userDocument as any);

      expect(result).toBeDefined();
    });

    it('should handle user with no image', () => {
      const userDocument = {
        ...MOCK_USER,
        image: null,
      };

      const result = resolver.image(userDocument as any);

      expect(result).toBeDefined();
    });
  });
});
