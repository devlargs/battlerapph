import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_CONTEXT, MOCK_USER, MOCK_USER_SERVICE } from '../../../mocks';
import { CreateUserInput, UpdateUserInput } from '../user.input';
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
      ],
    }).compile();

    resolver = module.get<UserResolver>(UserResolver);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('user', () => {
    it('should return a user by id', async () => {
      const userId = 'user_123';
      MOCK_USER_SERVICE.getById.mockResolvedValue(MOCK_USER);

      const result = await resolver.user(userId as any);

      expect(MOCK_USER_SERVICE.getById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(MOCK_USER);
    });

    it('should return null when user not found', async () => {
      const userId = 'user_456';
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
      createdBy: null,
    };

    it('should create a new user', async () => {
      const createdUser = { ...MOCK_USER, ...createUserInput };
      MOCK_USER_SERVICE.create.mockResolvedValue(createdUser);

      const result = await resolver.createUser(
        createUserInput,
        MOCK_CONTEXT as any,
      );

      expect(MOCK_USER_SERVICE.create).toHaveBeenCalledWith({
        ...createUserInput,
        createdBy: 'user_123',
      });
      expect(result).toEqual(createdUser);
    });
  });

  describe('deleteUser', () => {
    it('should delete a user successfully', async () => {
      const userId = 'user_456';
      MOCK_USER_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteUser(userId as any, MOCK_CONTEXT);

      expect(MOCK_USER_SERVICE.delete).toHaveBeenCalledWith(
        userId,
        'user',
        'user_123',
      );
      expect(result).toBe(true);
    });

    it('should return false when user deletion fails', async () => {
      const userId = 'user_456';
      MOCK_USER_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteUser(userId as any, MOCK_CONTEXT);

      expect(MOCK_USER_SERVICE.delete).toHaveBeenCalledWith(
        userId,
        'user',
        'user_123',
      );
      expect(result).toBe(false);
    });
  });

  describe('updateUser', () => {
    const updateUserInput: UpdateUserInput = {
      firstName: 'Updated',
      lastName: 'Name',
      emailAddress: 'updated@example.com',
      username: 'updateduser',
      image: null,
      imageBlurHash: null,
      updatedBy: null,
      role: 'user',
    };

    it('should update a user successfully', async () => {
      const userId = 'user_123';
      const updatedUser = { ...MOCK_USER, ...updateUserInput };
      MOCK_USER_SERVICE.update.mockResolvedValue(updatedUser);

      const result = await resolver.updateUser(
        updateUserInput,
        userId as any,
        MOCK_CONTEXT as any,
      );

      expect(MOCK_USER_SERVICE.update).toHaveBeenCalledWith(
        { ...updateUserInput, updatedBy: 'user_123' },
        userId,
      );
      expect(result).toEqual(updatedUser);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: 'creator_123', firstName: 'Creator' };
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
      const updater = { _id: 'updater_123', firstName: 'Updater' };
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
});
