import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONFIG_SERVICE,
  MOCK_CONTEXT,
  MOCK_CREATE_REPPIN_INPUT,
  MOCK_IDS,
  MOCK_REPPIN,
  MOCK_SLUGS,
  MOCK_UPDATE_REPPIN_INPUT,
} from '../../../mocks';
import { User } from '../../user/user.model';
import { ReppinResolver } from '../reppin.resolver';
import { ReppinService } from '../reppin.service';

describe('ReppinResolver', () => {
  let resolver: ReppinResolver;
  let mockReppinService: any;

  beforeEach(async () => {
    mockReppinService = {
      getById: jest.fn(),
      list: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
      getBySlug: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReppinResolver,
        {
          provide: ReppinService,
          useValue: mockReppinService,
        },
        {
          provide: ConfigService,
          useValue: MOCK_CONFIG_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<ReppinResolver>(ReppinResolver);

    jest.clearAllMocks();
  });

  describe('reppin', () => {
    it('should return a reppin by id', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      mockReppinService.getById.mockResolvedValue(MOCK_REPPIN);

      const result = await resolver.reppin(reppinId as any);

      expect(mockReppinService.getById).toHaveBeenCalledWith(reppinId);
      expect(result).toEqual(MOCK_REPPIN);
    });
  });

  describe('reppins', () => {
    it('should return paginated reppins list', async () => {
      const mockFilters = { page: 1, limit: 10 };
      const mockResult = { edges: [], pageInfo: {} };
      mockReppinService.list.mockResolvedValue(mockResult);

      const result = await resolver.reppins(mockFilters);

      expect(mockReppinService.list).toHaveBeenCalledWith(mockFilters);
      expect(result).toEqual(mockResult);
    });

    it('should return paginated reppins list without filters', async () => {
      const mockResult = { edges: [], pageInfo: {} };
      mockReppinService.list.mockResolvedValue(mockResult);

      const result = await resolver.reppins();

      expect(mockReppinService.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockResult);
    });
  });

  describe('createReppin', () => {
    it('should create a new reppin', async () => {
      mockReppinService.create.mockResolvedValue(MOCK_REPPIN);

      const result = await resolver.createReppin(
        MOCK_CREATE_REPPIN_INPUT,
        MOCK_CONTEXT,
      );

      expect(mockReppinService.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_REPPIN_INPUT,
        createdBy: MOCK_CONTEXT.req.user.id,
      });
      expect(result).toEqual(MOCK_REPPIN);
    });
  });

  describe('deleteReppin', () => {
    it('should delete a reppin', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      mockReppinService.delete.mockResolvedValue(true);

      const result = await resolver.deleteReppin(reppinId as any, MOCK_CONTEXT);

      expect(mockReppinService.delete).toHaveBeenCalledWith(
        reppinId,
        MOCK_CONTEXT.req.user.role,
      );
      expect(result).toBe(true);
    });
  });

  describe('updateReppin', () => {
    it('should update a reppin', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const updatedReppin = { ...MOCK_REPPIN, ...MOCK_UPDATE_REPPIN_INPUT };
      mockReppinService.update.mockResolvedValue(updatedReppin);

      const result = await resolver.updateReppin(
        MOCK_UPDATE_REPPIN_INPUT,
        reppinId as any,
        MOCK_CONTEXT,
      );

      expect(mockReppinService.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_REPPIN_INPUT, updatedBy: MOCK_CONTEXT.req.user.id },
        reppinId,
      );
      expect(result).toEqual(updatedReppin);
    });
  });

  describe('getReppinBySlug', () => {
    it('should return a reppin by slug', async () => {
      const slug = MOCK_SLUGS.FLIPTOP;
      mockReppinService.getBySlug.mockResolvedValue(MOCK_REPPIN);

      const result = await resolver.getReppinBySlug(slug);

      expect(mockReppinService.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_REPPIN);
    });
  });

  describe('createdBy', () => {
    it('should return the user who created the reppin', async () => {
      const mockUser = { id: MOCK_IDS.USER_ID, name: 'Test User' };
      const mockReppin = {
        ...MOCK_REPPIN,
        populate: jest.fn().mockResolvedValue(undefined),
        createdBy: mockUser,
      };

      const result = await resolver.createdBy(mockReppin as any);

      expect(mockReppin.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: User.name,
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null when createdBy is not set', async () => {
      const mockReppin = {
        ...MOCK_REPPIN,
        populate: jest.fn().mockResolvedValue(undefined),
        createdBy: null,
      };

      const result = await resolver.createdBy(mockReppin as any);

      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should return the user who updated the reppin', async () => {
      const mockUser = { id: MOCK_IDS.USER_ID, name: 'Test User' };
      const mockReppin = {
        ...MOCK_REPPIN,
        populate: jest.fn().mockResolvedValue(undefined),
        updatedBy: mockUser,
      };

      const result = await resolver.updatedBy(mockReppin as any);

      expect(mockReppin.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: User.name,
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null when updatedBy is not set', async () => {
      const mockReppin = {
        ...MOCK_REPPIN,
        populate: jest.fn().mockResolvedValue(undefined),
        updatedBy: null,
      };

      const result = await resolver.updatedBy(mockReppin as any);

      expect(result).toBeNull();
    });
  });
});
