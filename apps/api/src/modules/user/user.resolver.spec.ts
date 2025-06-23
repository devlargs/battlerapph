import { Test, TestingModule } from '@nestjs/testing';
import { GraphQLContext } from 'src/types/context';
import { CreateUserInput, UpdateUserInput } from './user.input';
import { UserResolver } from './user.resolver';
import { UserService } from './user.service';

describe('UserResolver', () => {
  let resolver: UserResolver;

  const mockUserService = {
    getById: jest.fn(),
    list: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    update: jest.fn(),
  };

  const mockUser = {
    _id: 'user_123',
    emailAddress: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'user',
    username: 'johndoe',
    image: 'https://example.com/image.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: null,
    updatedBy: null,
  };

  const mockContext: GraphQLContext = {
    req: {
      user: {
        id: 'user_123',
        role: 'user',
      },
    },
  } as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserResolver,
        {
          provide: UserService,
          useValue: mockUserService,
        },
      ],
    }).compile();

    resolver = module.get<UserResolver>(UserResolver);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('user', () => {
    it('should return a user by id', async () => {
      // Arrange
      const userId = 'user_123';
      mockUserService.getById.mockResolvedValue(mockUser);

      // Act
      const result = await resolver.user(userId as any);

      // Assert
      expect(mockUserService.getById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      // Arrange
      const userId = 'user_456';
      mockUserService.getById.mockResolvedValue(null);

      // Act
      const result = await resolver.user(userId as any);

      // Assert
      expect(mockUserService.getById).toHaveBeenCalledWith(userId);
      expect(result).toBeNull();
    });
  });

  describe('users', () => {
    it('should return users list with filters', async () => {
      // Arrange
      const filters = { first: 10, after: 'cursor123' };
      const mockConnection = {
        edges: [{ node: mockUser }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      mockUserService.list.mockResolvedValue(mockConnection);

      // Act
      const result = await resolver.users(filters);

      // Assert
      expect(mockUserService.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return users list without filters', async () => {
      // Arrange
      const mockConnection = {
        edges: [{ node: mockUser }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      mockUserService.list.mockResolvedValue(mockConnection);

      // Act
      const result = await resolver.users();

      // Assert
      expect(mockUserService.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createUser', () => {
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

    it('should create a new user', async () => {
      // Arrange
      const createdUser = { ...mockUser, ...createUserInput };
      mockUserService.create.mockResolvedValue(createdUser);

      // Act
      const result = await resolver.createUser(createUserInput, mockContext);

      // Assert
      expect(mockUserService.create).toHaveBeenCalledWith({
        ...createUserInput,
        createdBy: 'user_123',
      });
      expect(result).toEqual(createdUser);
    });
  });

  describe('deleteUser', () => {
    it('should delete a user successfully', async () => {
      // Arrange
      const userId = 'user_456';
      mockUserService.delete.mockResolvedValue(true);

      // Act
      const result = await resolver.deleteUser(userId as any, mockContext);

      // Assert
      expect(mockUserService.delete).toHaveBeenCalledWith(
        userId,
        'user',
        'user_123',
      );
      expect(result).toBe(true);
    });

    it('should return false when user deletion fails', async () => {
      // Arrange
      const userId = 'user_456';
      mockUserService.delete.mockResolvedValue(false);

      // Act
      const result = await resolver.deleteUser(userId as any, mockContext);

      // Assert
      expect(mockUserService.delete).toHaveBeenCalledWith(
        userId,
        'user',
        'user_123',
      );
      expect(result).toBe(false);
    });
  });

  describe('updateUser', () => {
    const updateUserInput: UpdateUserInput = {
      firstName: 'Jane',
      lastName: 'Smith',
      emailAddress: 'jane@example.com',
      username: null,
      image: null,
      imageBlurHash: null,
      role: 'user',
    };

    it('should update a user successfully', async () => {
      // Arrange
      const userId = 'user_123';
      const updatedUser = { ...mockUser, ...updateUserInput };
      mockUserService.update.mockResolvedValue(updatedUser);

      // Act
      const result = await resolver.updateUser(
        updateUserInput,
        userId as any,
        mockContext,
      );

      // Assert
      expect(mockUserService.update).toHaveBeenCalledWith(
        { ...updateUserInput, updatedBy: 'user_123' },
        userId,
      );
      expect(result).toEqual(updatedUser);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      // Arrange
      const creator = { _id: 'creator_123', firstName: 'Creator' };
      const userDocument = {
        ...mockUser,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      // Act
      const result = await resolver.createdBy(userDocument as any);

      // Assert
      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      // Arrange
      const userDocument = {
        ...mockUser,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      // Act
      const result = await resolver.createdBy(userDocument as any);

      // Assert
      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      // Arrange
      const updater = { _id: 'updater_123', firstName: 'Updater' };
      const userDocument = {
        ...mockUser,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      // Act
      const result = await resolver.updatedBy(userDocument as any);

      // Assert
      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      // Arrange
      const userDocument = {
        ...mockUser,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      // Act
      const result = await resolver.updatedBy(userDocument as any);

      // Assert
      expect(userDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });
});
