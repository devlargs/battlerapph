import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenError, ResourceNotFoundError } from 'src/types/errors';
import {
  MOCK_CREATE_TECHNIQUE_INPUT,
  MOCK_ROLE_SERVICE,
  MOCK_TECHNIQUE,
  MOCK_TECHNIQUE_MODEL,
  MOCK_UPDATE_TECHNIQUE_INPUT,
} from '../../../mocks';
import { RoleService } from '../../common/role/role.service';
import { Technique } from '../technique.model';
import { TechniqueService } from '../technique.service';

jest.mock('src/utils/createUniqueDocument', () => ({
  createUniqueDocument: jest.fn().mockResolvedValue(MOCK_TECHNIQUE),
}));

jest.mock('src/utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn().mockResolvedValue({
    edges: [{ node: MOCK_TECHNIQUE }],
    pageInfo: { hasNextPage: false, hasPreviousPage: false },
    totalCount: 1,
  }),
}));

describe('TechniqueService', () => {
  let service: TechniqueService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechniqueService,
        {
          provide: getModelToken(Technique.name),
          useValue: MOCK_TECHNIQUE_MODEL,
        },
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
      ],
    }).compile();

    service = module.get<TechniqueService>(TechniqueService);

    jest.clearAllMocks();

    // Configure RoleService mock
    MOCK_ROLE_SERVICE.isSuperAdmin.mockImplementation(
      (email: string) =>
        email === 'superadmin' || email === 'admin@example.com',
    );
    MOCK_ROLE_SERVICE.isAdmin.mockImplementation(
      (email: string) => email === 'admin@example.com',
    );
    MOCK_ROLE_SERVICE.hasRole.mockImplementation(
      (email: string, role: string) => {
        if (email === 'superadmin') return true;
        if (email === 'admin@example.com' && role === 'admin') return true;
        return false;
      },
    );
  });

  describe('create', () => {
    it('should create a new technique successfully', async () => {
      const result = await service.create(MOCK_CREATE_TECHNIQUE_INPUT);

      expect(result).toEqual(MOCK_TECHNIQUE);
    });
  });

  describe('getById', () => {
    it('should return technique by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_TECHNIQUE);
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('tch_123' as any);

      expect(MOCK_TECHNIQUE_MODEL.findById).toHaveBeenCalledWith('tch_123');
      expect(result).toEqual(MOCK_TECHNIQUE);
    });

    it('should return technique by id with specific fields', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_TECHNIQUE);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('tch_123' as any, ['name']);

      expect(mockSelect).toHaveBeenCalledWith(['name']);
      expect(result).toEqual(MOCK_TECHNIQUE);
    });
  });

  describe('delete', () => {
    it('should delete technique successfully for superadmin', async () => {
      const techniqueId = 'tch_123';
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_TECHNIQUE }),
      }));
      MOCK_TECHNIQUE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(techniqueId as any, 'superadmin');

      expect(MOCK_TECHNIQUE_MODEL.findById).toHaveBeenCalledWith(techniqueId);
      expect(MOCK_TECHNIQUE_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: techniqueId,
      });
      expect(result).toBe(true);
    });

    it('should throw ResourceNotFoundError when technique not found', async () => {
      const techniqueId = 'tch_123';
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.delete(techniqueId as any, 'superadmin'),
      ).rejects.toThrow(new ResourceNotFoundError('Technique not found'));
    });

    it('should throw ForbiddenError when non-superadmin tries to delete technique', async () => {
      const techniqueId = 'tch_123';
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_TECHNIQUE }),
      }));

      await expect(service.delete(techniqueId as any, 'user')).rejects.toThrow(
        new ForbiddenError(
          'You do not have permission to delete this technique',
        ),
      );
    });
  });

  describe('list', () => {
    it('should return techniques list with filters', async () => {
      const filters = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: MOCK_TECHNIQUE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };

      const result = await service.list(filters);

      expect(result).toEqual(mockConnection);
    });
  });

  describe('update', () => {
    it('should update technique successfully', async () => {
      const techniqueId = 'tch_123';
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => MOCK_TECHNIQUE }),
      }));
      MOCK_TECHNIQUE_MODEL.findByIdAndUpdate.mockResolvedValue(MOCK_TECHNIQUE);

      const result = await service.update(
        MOCK_UPDATE_TECHNIQUE_INPUT,
        techniqueId as any,
      );

      expect(MOCK_TECHNIQUE_MODEL.findById).toHaveBeenCalledWith(techniqueId);
      expect(MOCK_TECHNIQUE_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        techniqueId,
        MOCK_UPDATE_TECHNIQUE_INPUT,
        { new: true },
      );
      expect(result).toEqual(MOCK_TECHNIQUE);
    });

    it('should throw ResourceNotFoundError when technique not found', async () => {
      const techniqueId = 'tch_123';
      MOCK_TECHNIQUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: async () => null }),
      }));

      await expect(
        service.update(MOCK_UPDATE_TECHNIQUE_INPUT, techniqueId as any),
      ).rejects.toThrow(new ResourceNotFoundError('Technique not found'));
    });
  });

  describe('countDocuments', () => {
    it('should return count of techniques', async () => {
      MOCK_TECHNIQUE_MODEL.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MOCK_TECHNIQUE_MODEL.countDocuments).toHaveBeenCalled();
      expect(result).toBe(10);
    });
  });

  describe('getBySlug', () => {
    it('should return technique by slug', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_TECHNIQUE);
      MOCK_TECHNIQUE_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getBySlug('freestyle');

      expect(MOCK_TECHNIQUE_MODEL.findOne).toHaveBeenCalledWith({
        slug: 'freestyle',
      });
      expect(result).toEqual(MOCK_TECHNIQUE);
    });
  });
});
