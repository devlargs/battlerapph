import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import * as buildImageUrlModule from 'src/utils/buildImageUrl';
import { FounderResolver } from '../founder.resolver';
import { FounderService } from '../founder.service';

describe('FounderResolver', () => {
  let resolver: FounderResolver;
  let founderService: FounderService;

  const mockFounderService = {
    getById: jest.fn(),
    list: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    update: jest.fn(),
    getBySlug: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockContext = {
    req: {
      user: {
        id: 'user123',
        email: 'test@example.com',
      },
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FounderResolver,
        {
          provide: FounderService,
          useValue: mockFounderService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    resolver = module.get<FounderResolver>(FounderResolver);
    founderService = module.get<FounderService>(FounderService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('founder', () => {
    it('should return founder by id', async () => {
      const founderId = 'fnd123';
      const founder = { _id: founderId, alias: 'John Doe' };

      mockFounderService.getById.mockResolvedValue(founder);

      const result = await resolver.founder(founderId);

      expect(founderService.getById).toHaveBeenCalledWith(founderId);
      expect(result).toEqual(founder);
    });
  });

  describe('founders', () => {
    it('should return paginated founders', async () => {
      const filters = { page: 1, limit: 10 };
      const expectedResult = {
        edges: [],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 0,
      };

      mockFounderService.list.mockResolvedValue(expectedResult);

      const result = await resolver.founders(filters);

      expect(founderService.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(expectedResult);
    });

    it('should return paginated founders without filters', async () => {
      const expectedResult = {
        edges: [],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 0,
      };

      mockFounderService.list.mockResolvedValue(expectedResult);

      const result = await resolver.founders();

      expect(founderService.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getFounderBySlug', () => {
    it('should return founder by slug', async () => {
      const slug = 'john-doe';
      const founder = { _id: 'fnd123', alias: 'John Doe', slug };

      mockFounderService.getBySlug.mockResolvedValue(founder);

      const result = await resolver.getFounderBySlug(slug);

      expect(founderService.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(founder);
    });
  });

  describe('createFounder', () => {
    it('should create founder with user context', async () => {
      const input = {
        alias: 'John Doe',
        facebook: 'https://facebook.com/johndoe',
        createdBy: 'user123',
      };
      const createdFounder = { _id: 'fnd123', ...input };

      mockFounderService.create.mockResolvedValue(createdFounder);

      const result = await resolver.createFounder(input, mockContext as any);

      expect(founderService.create).toHaveBeenCalledWith({
        ...input,
        createdBy: 'user123',
      });
      expect(result).toEqual(createdFounder);
    });
  });

  describe('deleteFounder', () => {
    it('should delete founder by id', async () => {
      const founderId = 'fnd123';

      mockFounderService.delete.mockResolvedValue(true);

      const result = await resolver.deleteFounder(founderId);

      expect(founderService.delete).toHaveBeenCalledWith(founderId);
      expect(result).toBe(true);
    });
  });

  describe('updateFounder', () => {
    it('should update founder with user context', async () => {
      const founderId = 'fnd123';
      const input = { alias: 'Updated Name', updatedBy: 'user123' };
      const updatedFounder = { _id: founderId, ...input };

      mockFounderService.update.mockResolvedValue(updatedFounder);

      const result = await resolver.updateFounder(
        input,
        founderId,
        mockContext as any,
      );

      expect(founderService.update).toHaveBeenCalledWith(
        { ...input, updatedBy: 'user123' },
        founderId,
      );
      expect(result).toEqual(updatedFounder);
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const mockFounder = {
        populate: jest.fn().mockReturnThis(),
        createdBy: { _id: 'user123', name: 'Test User' },
      };

      const result = await resolver.createdBy(mockFounder as any);

      expect(mockFounder.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(mockFounder.createdBy);
    });

    it('should return null when createdBy is null', async () => {
      const mockFounder = {
        populate: jest.fn().mockReturnThis(),
        createdBy: null,
      };

      const result = await resolver.createdBy(mockFounder as any);

      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const mockFounder = {
        populate: jest.fn().mockReturnThis(),
        updatedBy: { _id: 'user456', name: 'Updated User' },
      };

      const result = await resolver.updatedBy(mockFounder as any);

      expect(mockFounder.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(mockFounder.updatedBy);
    });

    it('should return null when updatedBy is null', async () => {
      const mockFounder = {
        populate: jest.fn().mockReturnThis(),
        updatedBy: null,
      };

      const result = await resolver.updatedBy(mockFounder as any);

      expect(result).toBeNull();
    });
  });

  describe('image', () => {
    it('should return image URL using image resolver', () => {
      const mockFounder = { image: 'test-image.jpg' };
      const expectedUrl = 'http://example.com/test-image.jpg';

      // Mock buildImageUrl utility
      jest
        .spyOn(buildImageUrlModule, 'buildImageUrl')
        .mockReturnValue(expectedUrl);

      const result = resolver.image(mockFounder as any);

      expect(result).toBe(expectedUrl);
    });
  });
});
