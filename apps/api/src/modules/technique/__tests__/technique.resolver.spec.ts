import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_CONTEXT,
  MOCK_CREATE_TECHNIQUE_INPUT,
  MOCK_IDS,
  MOCK_TECHNIQUE,
  MOCK_TECHNIQUE_SERVICE,
  MOCK_UPDATE_TECHNIQUE_INPUT,
} from '../../../mocks';
import { TechniqueResolver } from '../technique.resolver';
import { TechniqueService } from '../technique.service';

describe('TechniqueResolver', () => {
  let resolver: TechniqueResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechniqueResolver,
        {
          provide: TechniqueService,
          useValue: MOCK_TECHNIQUE_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<TechniqueResolver>(TechniqueResolver);

    jest.clearAllMocks();
  });

  describe('technique', () => {
    it('should return a technique by id', async () => {
      const techniqueId = MOCK_IDS.TECHNIQUE_ID;
      MOCK_TECHNIQUE_SERVICE.getById.mockResolvedValue(MOCK_TECHNIQUE);

      const result = await resolver.technique(techniqueId as any);

      expect(MOCK_TECHNIQUE_SERVICE.getById).toHaveBeenCalledWith(techniqueId);
      expect(result).toEqual(MOCK_TECHNIQUE);
    });

    it('should return null when technique not found', async () => {
      const techniqueId = MOCK_IDS.TECHNIQUE_ID_2;
      MOCK_TECHNIQUE_SERVICE.getById.mockResolvedValue(null);

      const result = await resolver.technique(techniqueId as any);

      expect(MOCK_TECHNIQUE_SERVICE.getById).toHaveBeenCalledWith(techniqueId);
      expect(result).toBeNull();
    });
  });

  describe('techniques', () => {
    it('should return techniques list with filters', async () => {
      const filters = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: MOCK_TECHNIQUE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_TECHNIQUE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.techniques(filters);

      expect(MOCK_TECHNIQUE_SERVICE.list).toHaveBeenCalledWith(filters);
      expect(result).toEqual(mockConnection);
    });

    it('should return techniques list without filters', async () => {
      const mockConnection = {
        edges: [{ node: MOCK_TECHNIQUE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };
      MOCK_TECHNIQUE_SERVICE.list.mockResolvedValue(mockConnection);

      const result = await resolver.techniques();

      expect(MOCK_TECHNIQUE_SERVICE.list).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockConnection);
    });
  });

  describe('createTechnique', () => {
    it('should create a new technique', async () => {
      const createdTechnique = {
        ...MOCK_TECHNIQUE,
        ...MOCK_CREATE_TECHNIQUE_INPUT,
      };
      MOCK_TECHNIQUE_SERVICE.create.mockResolvedValue(createdTechnique);

      const result = await resolver.createTechnique(
        MOCK_CREATE_TECHNIQUE_INPUT,
        MOCK_CONTEXT,
      );

      expect(MOCK_TECHNIQUE_SERVICE.create).toHaveBeenCalledWith({
        ...MOCK_CREATE_TECHNIQUE_INPUT,
        createdBy: MOCK_IDS.USER_ID,
      });
      expect(result).toEqual(createdTechnique);
    });
  });

  describe('deleteTechnique', () => {
    it('should delete a technique successfully', async () => {
      const techniqueId = MOCK_IDS.TECHNIQUE_ID_2;
      MOCK_TECHNIQUE_SERVICE.delete.mockResolvedValue(true);

      const result = await resolver.deleteTechnique(
        techniqueId as any,
        MOCK_CONTEXT,
      );

      expect(MOCK_TECHNIQUE_SERVICE.delete).toHaveBeenCalledWith(
        techniqueId,
        'user',
      );
      expect(result).toBe(true);
    });

    it('should return false when technique deletion fails', async () => {
      const techniqueId = MOCK_IDS.TECHNIQUE_ID_2;
      MOCK_TECHNIQUE_SERVICE.delete.mockResolvedValue(false);

      const result = await resolver.deleteTechnique(
        techniqueId as any,
        MOCK_CONTEXT,
      );

      expect(MOCK_TECHNIQUE_SERVICE.delete).toHaveBeenCalledWith(
        techniqueId,
        'user',
      );
      expect(result).toBe(false);
    });
  });

  describe('updateTechnique', () => {
    it('should update a technique successfully', async () => {
      const techniqueId = MOCK_IDS.TECHNIQUE_ID;
      const updatedTechnique = {
        ...MOCK_TECHNIQUE,
        ...MOCK_UPDATE_TECHNIQUE_INPUT,
      };
      MOCK_TECHNIQUE_SERVICE.update.mockResolvedValue(updatedTechnique);

      const result = await resolver.updateTechnique(
        MOCK_UPDATE_TECHNIQUE_INPUT,
        techniqueId as any,
        MOCK_CONTEXT,
      );

      expect(MOCK_TECHNIQUE_SERVICE.update).toHaveBeenCalledWith(
        { ...MOCK_UPDATE_TECHNIQUE_INPUT, updatedBy: MOCK_IDS.USER_ID },
        techniqueId,
      );
      expect(result).toEqual(updatedTechnique);
    });
  });

  describe('getTechniqueBySlug', () => {
    it('should return technique by slug', async () => {
      const slug = 'freestyle';
      MOCK_TECHNIQUE_SERVICE.getBySlug.mockResolvedValue(MOCK_TECHNIQUE);

      const result = await resolver.getTechniqueBySlug(slug);

      expect(MOCK_TECHNIQUE_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toEqual(MOCK_TECHNIQUE);
    });

    it('should return null when technique not found by slug', async () => {
      const slug = 'nonexistent';
      MOCK_TECHNIQUE_SERVICE.getBySlug.mockResolvedValue(null);

      const result = await resolver.getTechniqueBySlug(slug);

      expect(MOCK_TECHNIQUE_SERVICE.getBySlug).toHaveBeenCalledWith(slug);
      expect(result).toBeNull();
    });
  });

  describe('createdBy', () => {
    it('should populate and return createdBy user', async () => {
      const creator = { _id: MOCK_IDS.USER_ID, firstName: 'Creator' };
      const techniqueDocument = {
        ...MOCK_TECHNIQUE,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = creator;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(techniqueDocument as any);

      expect(techniqueDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toEqual(creator);
    });

    it('should return null when createdBy is null', async () => {
      const techniqueDocument = {
        ...MOCK_TECHNIQUE,
        populate: jest.fn().mockImplementation(function () {
          this.createdBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.createdBy(techniqueDocument as any);

      expect(techniqueDocument.populate).toHaveBeenCalledWith({
        path: 'createdBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });

  describe('updatedBy', () => {
    it('should populate and return updatedBy user', async () => {
      const updater = { _id: MOCK_IDS.USER_ID_2, firstName: 'Updater' };
      const techniqueDocument = {
        ...MOCK_TECHNIQUE,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = updater;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(techniqueDocument as any);

      expect(techniqueDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toEqual(updater);
    });

    it('should return null when updatedBy is null', async () => {
      const techniqueDocument = {
        ...MOCK_TECHNIQUE,
        populate: jest.fn().mockImplementation(function () {
          this.updatedBy = null;
          return Promise.resolve(this);
        }),
      };

      const result = await resolver.updatedBy(techniqueDocument as any);

      expect(techniqueDocument.populate).toHaveBeenCalledWith({
        path: 'updatedBy',
        model: 'User',
      });
      expect(result).toBeNull();
    });
  });
});
