import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_BLUR_HASHES,
  MOCK_CREATE_EMCEE_INPUT,
  MOCK_EMCEE,
  MOCK_EMCEE_MODEL,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_REPPIN_SERVICE,
  MOCK_ROLES,
  MOCK_ROLE_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_SLUGS,
  MOCK_TECHNIQUE_SERVICE,
  MOCK_UPDATE_EMCEE_INPUT,
} from '../../../mocks';
import {
  ResourceInUseError,
  ResourceNotFoundError,
} from '../../../types/errors';
import { BattleService } from '../../battle/battle.service';
import { RoleService } from '../../common/role/role.service';
import { ReppinService } from '../../reppin/reppin.service';
import { S3Service } from '../../s3/s3.service';
import { TechniqueService } from '../../technique/technique.service';
import { Emcee } from '../emcee.model';
import { EmceeService } from '../emcee.service';

jest.mock('../../../utils/createUniqueDocument', () => ({
  createUniqueDocument: jest.fn(),
}));

jest.mock('../../../utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn(),
}));

import { createUniqueDocument } from '../../../utils/createUniqueDocument';
import { paginateWithFilters } from '../../../utils/paginateWithFilters';

describe('EmceeService', () => {
  let service: EmceeService;
  let mockBattleService: any;

  beforeEach(async () => {
    mockBattleService = {
      emceeHasBattle: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmceeService,
        {
          provide: getModelToken(Emcee.name),
          useValue: MOCK_EMCEE_MODEL,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
        {
          provide: BattleService,
          useValue: mockBattleService,
        },
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
        {
          provide: ReppinService,
          useValue: MOCK_REPPIN_SERVICE,
        },
        {
          provide: TechniqueService,
          useValue: MOCK_TECHNIQUE_SERVICE,
        },
      ],
    }).compile();

    service = module.get<EmceeService>(EmceeService);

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
    it('should create a new emcee without image source', async () => {
      const input = { ...MOCK_CREATE_EMCEE_INPUT, imageSource: undefined };
      const expectedInput = {
        ...input,
        hometown: [
          {
            city: 'Manila',
            province: 'Metro Manila',
            region: 'NCR',
          },
          {
            city: 'Cebu City',
            province: 'Cebu',
            region: 'VII',
          },
        ],
      };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      const result = await service.create(input);

      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        expectedInput,
        'alias',
        expect.any(Function),
      );
      expect(result).toEqual(MOCK_EMCEE);
    });

    it('should not re-upload an image that was already uploaded', async () => {
      const input = {
        ...MOCK_CREATE_EMCEE_INPUT,
        image: 'test-bucket/emcee/already-uploaded--w=800--h=600.jpg',
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
      };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      await service.create(input);

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).not.toHaveBeenCalled();
      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        expect.objectContaining({
          image: 'test-bucket/emcee/already-uploaded--w=800--h=600.jpg',
          imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
        }),
        'alias',
        expect.any(Function),
      );
    });

    it('should create a new emcee with image source', async () => {
      const input = {
        ...MOCK_CREATE_EMCEE_INPUT,
        image: undefined,
        imageBlurHash: undefined,
      };
      const uploadResult = {
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
      };
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue(uploadResult);
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      const result = await service.create(input);

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalledWith(
        input.imageSource,
        'emcee',
        input.alias,
      );
      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        {
          ...input,
          ...uploadResult,
          hometown: [
            {
              city: 'Manila',
              province: 'Metro Manila',
              region: 'NCR',
            },
            {
              city: 'Cebu City',
              province: 'Cebu',
              region: 'VII',
            },
          ],
        },
        'alias',
        expect.any(Function),
      );
      expect(result).toEqual(MOCK_EMCEE);
    });

    it('should create a new emcee with hometown and populate regions', async () => {
      const input = {
        ...MOCK_CREATE_EMCEE_INPUT,
        hometown: [
          {
            city: 'Manila',
            province: 'Metro Manila',
          },
          {
            city: 'Cebu City',
            province: 'Cebu',
          },
        ],
      };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      const result = await service.create(input);

      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        {
          ...input,
          hometown: [
            {
              city: 'Manila',
              province: 'Metro Manila',
              region: 'NCR',
            },
            {
              city: 'Cebu City',
              province: 'Cebu',
              region: 'VII',
            },
          ],
        },
        'alias',
        expect.any(Function),
      );
      expect(result).toEqual(MOCK_EMCEE);
    });

    it('should throw an error when invalid province is provided', async () => {
      const input = {
        ...MOCK_CREATE_EMCEE_INPUT,
        hometown: [
          {
            city: 'Invalid City',
            province: 'Invalid Province',
          },
        ],
      };

      await expect(service.create(input)).rejects.toThrow(
        'Invalid province: Invalid Province',
      );
    });
  });

  describe('getById', () => {
    it('should return an emcee by id', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue(MOCK_EMCEE);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });

      const result = await service.getById(emceeId as any);

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith('');
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_EMCEE);
    });

    it('should return an emcee by id with select fields', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const selectFields = ['alias', 'firstName'];
      const mockExec = jest.fn().mockResolvedValue(MOCK_EMCEE);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });

      const result = await service.getById(emceeId as any, selectFields);

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith(selectFields);
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_EMCEE);
    });
  });

  describe('delete', () => {
    it('should delete an emcee successfully for superadmin', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_EMCEE,
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });
      mockBattleService.emceeHasBattle.mockResolvedValue(false);
      MOCK_EMCEE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(
        emceeId as any,
        MOCK_ROLES.SUPER_ADMIN,
      );

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith(['image']);
      expect(mockBattleService.emceeHasBattle).toHaveBeenCalledWith(emceeId);
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'emcee',
        MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      );
      expect(MOCK_EMCEE_MODEL.deleteOne).toHaveBeenCalledWith({ _id: emceeId });
      expect(result).toBe(true);
    });

    it('should throw ResourceNotFoundError when emcee not found', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.delete(emceeId as any, MOCK_ROLES.SUPER_ADMIN),
      ).rejects.toThrow(ResourceNotFoundError);

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith(['image']);
      expect(mockBattleService.emceeHasBattle).not.toHaveBeenCalled();
    });

    it('should throw ResourceInUseError when emcee has associated battles', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_EMCEE,
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });
      mockBattleService.emceeHasBattle.mockResolvedValue(true);

      await expect(
        service.delete(emceeId as any, MOCK_ROLES.SUPER_ADMIN),
      ).rejects.toThrow(ResourceInUseError);

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith(['image']);
      expect(mockBattleService.emceeHasBattle).toHaveBeenCalledWith(emceeId);
      expect(MOCK_S3_SERVICE.deleteFile).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenError for non-superadmin users', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_EMCEE,
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.delete(emceeId as any, MOCK_ROLES.USER),
      ).rejects.toThrow('You do not have permission to delete this emcee');

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith(['image']);
      expect(mockBattleService.emceeHasBattle).not.toHaveBeenCalled();
    });
  });

  describe('list', () => {
    it('should return emcees list with filters', async () => {
      const filters = { page: 1, limit: 10 };
      const mockConnection = {
        edges: [{ node: MOCK_EMCEE }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          currentPage: 1,
          totalCount: 5,
          totalPages: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(paginateWithFilters).toHaveBeenCalledWith(MOCK_EMCEE_MODEL, {
        ...filters,
        customQuery: {},
      });
      expect(result).toEqual(mockConnection);
    });

    it('should filter emcees by isComplete true when provided', async () => {
      const filters = { page: 1, limit: 10, isComplete: true };
      const mockConnection = {
        edges: [{ node: MOCK_EMCEE }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          currentPage: 1,
          totalCount: 1,
          totalPages: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(paginateWithFilters).toHaveBeenCalledWith(MOCK_EMCEE_MODEL, {
        ...filters,
        customQuery: { isComplete: true },
      });
      expect(result).toEqual(mockConnection);
    });

    it('should filter incomplete emcees including missing isComplete field', async () => {
      const filters = { page: 1, limit: 10, isComplete: false };
      const mockConnection = {
        edges: [{ node: MOCK_EMCEE }],
        pageInfo: {
          hasNextPage: false,
          hasPreviousPage: false,
          currentPage: 1,
          totalCount: 1,
          totalPages: 1,
        },
      };

      (paginateWithFilters as jest.Mock).mockResolvedValue(mockConnection);

      const result = await service.list(filters);

      expect(paginateWithFilters).toHaveBeenCalledWith(MOCK_EMCEE_MODEL, {
        ...filters,
        customQuery: {
          $or: [{ isComplete: false }, { isComplete: { $exists: false } }],
        },
      });
      expect(result).toEqual(mockConnection);
    });
  });

  describe('update', () => {
    it('should update an emcee successfully', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const updatedEmcee = { ...MOCK_EMCEE, ...MOCK_UPDATE_EMCEE_INPUT };
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_EMCEE,
        image: MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(
        MOCK_UPDATE_EMCEE_INPUT,
      );
      MOCK_EMCEE_MODEL.findByIdAndUpdate.mockResolvedValue(updatedEmcee);

      const result = await service.update(
        MOCK_UPDATE_EMCEE_INPUT,
        emceeId as any,
      );

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith([
        'image',
        'imageSource',
        'alias',
      ]);
      expect(MOCK_S3_SERVICE.transformUpdateInput).toHaveBeenCalledWith(
        MOCK_UPDATE_EMCEE_INPUT,
        MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
        'emcee',
        MOCK_UPDATE_EMCEE_INPUT.alias || MOCK_EMCEE.alias,
        MOCK_EMCEE.imageSource,
      );
      expect(MOCK_EMCEE_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        emceeId,
        {
          ...MOCK_UPDATE_EMCEE_INPUT,
          hometown: [
            {
              city: 'Davao',
              province: 'Davao del Sur',
              region: 'XI',
            },
            {
              city: undefined,
              province: 'Iloilo',
              region: 'VI',
            },
          ],
        },
        { new: true },
      );
      expect(result).toEqual(updatedEmcee);
    });

    it('should throw ResourceNotFoundError when emcee not found', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(MOCK_UPDATE_EMCEE_INPUT, emceeId as any),
      ).rejects.toThrow(ResourceNotFoundError);

      expect(MOCK_EMCEE_MODEL.findById).toHaveBeenCalledWith(emceeId);
      expect(mockSelect).toHaveBeenCalledWith([
        'image',
        'imageSource',
        'alias',
      ]);
      expect(MOCK_S3_SERVICE.transformUpdateInput).not.toHaveBeenCalled();
    });

    it('should handle update error and cleanup uploaded image', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_EMCEE,
        image: MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });

      // Mock the update to fail
      MOCK_EMCEE_MODEL.findByIdAndUpdate.mockImplementation(() => {
        throw new Error('Update failed');
      });

      await expect(
        service.update(MOCK_UPDATE_EMCEE_INPUT, emceeId as any),
      ).rejects.toThrow('Update failed');

      // Verify deleteFile was called in cleanup
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'emcee',
        MOCK_IMAGE_URLS.EXAMPLE_NEW_IMAGE,
      );
    });

    it('should not cleanup when updatedData has no image', async () => {
      const emceeId = MOCK_IDS.EMCEE_ID;
      const mockUpdatedData = {
        ...MOCK_UPDATE_EMCEE_INPUT,
      };
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_EMCEE,
        image: MOCK_IMAGE_URLS.EXAMPLE_OLD_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_EMCEE_MODEL.findById.mockReturnValue({ select: mockSelect });
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(mockUpdatedData);
      MOCK_EMCEE_MODEL.findByIdAndUpdate.mockRejectedValue(
        new Error('Update failed'),
      );

      await expect(
        service.update(MOCK_UPDATE_EMCEE_INPUT, emceeId as any),
      ).rejects.toThrow('Update failed');

      expect(MOCK_S3_SERVICE.deleteFile).not.toHaveBeenCalled();
    });
  });

  describe('countDocuments', () => {
    it('should count all emcees', async () => {
      MOCK_EMCEE_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments();

      expect(MOCK_EMCEE_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(5);
    });

    it('should count emcees with image filter', async () => {
      MOCK_EMCEE_MODEL.countDocuments.mockResolvedValue(3);

      const result = await service.countDocuments(true);

      expect(MOCK_EMCEE_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(3);
    });
  });

  describe('getBySlug', () => {
    it('should return an emcee by slug', async () => {
      const slug = MOCK_SLUGS.EMCEE_SLUG;
      const mockExec = jest.fn().mockResolvedValue(MOCK_EMCEE);
      MOCK_EMCEE_MODEL.findOne.mockReturnValue({ exec: mockExec });

      const result = await service.getBySlug(slug);

      expect(MOCK_EMCEE_MODEL.findOne).toHaveBeenCalledWith({ slug });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_EMCEE);
    });
  });

  describe('getByIds', () => {
    it('should return emcees by ids', async () => {
      const ids = [MOCK_IDS.EMCEE_ID, MOCK_IDS.EMCEE_ID_2];
      const mockEmcees = [
        MOCK_EMCEE,
        { ...MOCK_EMCEE, _id: MOCK_IDS.EMCEE_ID_2 },
      ];
      const mockExec = jest.fn().mockResolvedValue(mockEmcees);
      MOCK_EMCEE_MODEL.find.mockReturnValue({ exec: mockExec });

      const result = await service.getByIds(ids);

      expect(MOCK_EMCEE_MODEL.find).toHaveBeenCalledWith({ _id: { $in: ids } });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(mockEmcees);
    });

    it('should return empty array when no emcees found', async () => {
      const ids = ['emcee_999', 'emcee_998'];
      const mockExec = jest.fn().mockResolvedValue([]);
      MOCK_EMCEE_MODEL.find.mockReturnValue({ exec: mockExec });

      const result = await service.getByIds(ids);

      expect(MOCK_EMCEE_MODEL.find).toHaveBeenCalledWith({ _id: { $in: ids } });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe('validateReppinIds', () => {
    it('should not throw error for valid reppin IDs', async () => {
      const validIds = ['rpn_1', 'rpn_2'];
      const mockReppin = [
        { _id: 'rpn_1', name: 'Reppin 1' },
        { _id: 'rpn_2', name: 'Reppin 2' },
      ];
      MOCK_REPPIN_SERVICE.getByIds.mockResolvedValue(mockReppin);

      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, reppin: validIds }),
      ).resolves.toBeDefined();
    });

    it('should throw ValidationError for invalid reppin ID prefixes', async () => {
      const invalidIds = ['invalid_1', 'technique_2'];

      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, reppin: invalidIds }),
      ).rejects.toThrow(
        "Invalid reppin IDs: invalid_1, technique_2. Reppin IDs must start with 'rpn'",
      );
    });

    it('should throw ValidationError when reppin IDs not found', async () => {
      const ids = ['rpn_1', 'rpn_999'];
      MOCK_REPPIN_SERVICE.getByIds.mockResolvedValue([
        { _id: 'rpn_1', name: 'Reppin 1' },
      ]);

      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, reppin: ids }),
      ).rejects.toThrow('Reppin not found: rpn_999');
    });

    it('should not throw error when reppin IDs is empty array', async () => {
      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, reppin: [] }),
      ).resolves.toBeDefined();

      expect(MOCK_REPPIN_SERVICE.getByIds).not.toHaveBeenCalled();
    });

    it('should not throw error when reppin IDs is undefined', async () => {
      const input = { ...MOCK_CREATE_EMCEE_INPUT };
      delete input.reppin;

      await expect(service.create(input)).resolves.toBeDefined();

      expect(MOCK_REPPIN_SERVICE.getByIds).not.toHaveBeenCalled();
    });
  });

  describe('validateTechniqueIds', () => {
    it('should not throw error for valid technique IDs', async () => {
      const validIds = ['tch_1', 'tch_2'];
      const mockTechniques = [
        { _id: 'tch_1', name: 'Technique 1' },
        { _id: 'tch_2', name: 'Technique 2' },
      ];
      MOCK_TECHNIQUE_SERVICE.getByIds.mockResolvedValue(mockTechniques);

      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, techniques: validIds }),
      ).resolves.toBeDefined();
    });

    it('should throw ValidationError for invalid technique ID prefixes', async () => {
      const invalidIds = ['invalid_1', 'reppin_2'];

      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, techniques: invalidIds }),
      ).rejects.toThrow(
        "Invalid technique IDs: invalid_1, reppin_2. Technique IDs must start with 'tch'",
      );
    });

    it('should throw ValidationError when technique IDs not found', async () => {
      const ids = ['tch_1', 'tch_999'];
      MOCK_TECHNIQUE_SERVICE.getByIds.mockResolvedValue([
        { _id: 'tch_1', name: 'Technique 1' },
      ]);

      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, techniques: ids }),
      ).rejects.toThrow('Techniques not found: tch_999');
    });

    it('should not throw error when technique IDs is empty array', async () => {
      await expect(
        service.create({ ...MOCK_CREATE_EMCEE_INPUT, techniques: [] }),
      ).resolves.toBeDefined();

      expect(MOCK_TECHNIQUE_SERVICE.getByIds).not.toHaveBeenCalled();
    });

    it('should not throw error when technique IDs is undefined', async () => {
      const input = { ...MOCK_CREATE_EMCEE_INPUT };
      delete input.techniques;

      await expect(service.create(input)).resolves.toBeDefined();

      expect(MOCK_TECHNIQUE_SERVICE.getByIds).not.toHaveBeenCalled();
    });
  });

  describe('populateHometownRegions', () => {
    it('should return empty array when hometown is empty', async () => {
      const input = { ...MOCK_CREATE_EMCEE_INPUT, hometown: [] };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      await service.create(input);

      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        expect.objectContaining({
          hometown: [],
        }),
        'alias',
        expect.any(Function),
      );
    });

    it('should return empty array when hometown is null', async () => {
      const input = { ...MOCK_CREATE_EMCEE_INPUT, hometown: null };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      await service.create(input);

      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        expect.not.objectContaining({
          hometown: expect.anything(),
        }),
        'alias',
        expect.any(Function),
      );
    });

    it('should handle hometown without city field', async () => {
      const input = {
        ...MOCK_CREATE_EMCEE_INPUT,
        hometown: [
          {
            province: 'Metro Manila',
          },
        ],
      };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_EMCEE);

      await service.create(input);

      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_EMCEE_MODEL,
        expect.objectContaining({
          hometown: [
            {
              city: undefined,
              province: 'Metro Manila',
              region: 'NCR',
            },
          ],
        }),
        'alias',
        expect.any(Function),
      );
    });
  });

  describe('create with cleanup callback', () => {
    it('should call cleanup callback when createUniqueDocument calls it', async () => {
      const uploadResult = {
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
      };
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue(uploadResult);

      (createUniqueDocument as jest.Mock).mockImplementation(
        async (model, input, field, cleanup) => {
          // Simulate cleanup being called
          await cleanup();
          return MOCK_EMCEE;
        },
      );

      await service.create({
        ...MOCK_CREATE_EMCEE_INPUT,
        image: undefined,
        imageBlurHash: undefined,
      });

      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'emcee',
        MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      );
    });

    it('should not call deleteFile when uploadResult has no image in cleanup', async () => {
      const uploadResult = {
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
      };
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue(uploadResult);

      (createUniqueDocument as jest.Mock).mockImplementation(
        async (model, input, field, cleanup) => {
          // Simulate cleanup being called
          await cleanup();
          return MOCK_EMCEE;
        },
      );

      await service.create(MOCK_CREATE_EMCEE_INPUT);

      expect(MOCK_S3_SERVICE.deleteFile).not.toHaveBeenCalled();
    });
  });
});
