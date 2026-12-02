import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_BLUR_HASHES,
  MOCK_CREATE_REPPIN_INPUT,
  MOCK_IDS,
  MOCK_IMAGE_URLS,
  MOCK_REPPIN,
  MOCK_REPPIN_MODEL,
  MOCK_ROLES,
  MOCK_ROLE_SERVICE,
  MOCK_S3_SERVICE,
  MOCK_SLUGS,
  MOCK_UPDATE_REPPIN_INPUT,
} from '../../../mocks';
import { ResourceNotFoundError } from '../../../types/errors';
import { RoleService } from '../../common/role/role.service';
import { S3Service } from '../../s3/s3.service';
import { Reppin } from '../reppin.model';
import { ReppinService } from '../reppin.service';

jest.mock('../../../utils/createUniqueDocument', () => ({
  createUniqueDocument: jest.fn(),
}));

jest.mock('../../../utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn(),
}));

import { createUniqueDocument } from '../../../utils/createUniqueDocument';
import { paginateWithFilters } from '../../../utils/paginateWithFilters';

describe('ReppinService', () => {
  let service: ReppinService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReppinService,
        {
          provide: getModelToken(Reppin.name),
          useValue: MOCK_REPPIN_MODEL,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
        {
          provide: RoleService,
          useValue: MOCK_ROLE_SERVICE,
        },
      ],
    }).compile();

    service = module.get<ReppinService>(ReppinService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new reppin without image source', async () => {
      const input = { ...MOCK_CREATE_REPPIN_INPUT, imageSource: undefined };
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_REPPIN);

      const result = await service.create(input);

      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_REPPIN_MODEL,
        input,
        'name',
        expect.any(Function),
      );
      expect(result).toEqual(MOCK_REPPIN);
    });

    it('should create a new reppin with image source', async () => {
      const uploadResult = {
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
      };
      MOCK_S3_SERVICE.uploadFileFromUrl.mockResolvedValue(uploadResult);
      (createUniqueDocument as jest.Mock).mockResolvedValue(MOCK_REPPIN);

      const input = {
        ...MOCK_CREATE_REPPIN_INPUT,
        image: undefined,
        imageBlurHash: undefined,
      };

      const result = await service.create(input);

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalledWith(
        input.imageSource,
        'reppin',
        input.name,
      );
      expect(createUniqueDocument).toHaveBeenCalledWith(
        MOCK_REPPIN_MODEL,
        { ...input, ...uploadResult },
        'name',
        expect.any(Function),
      );
      expect(result).toEqual(MOCK_REPPIN);
    });
  });

  describe('getById', () => {
    it('should return a reppin by id', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const mockExec = jest.fn().mockResolvedValue(MOCK_REPPIN);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_REPPIN_MODEL.findById.mockReturnValue({ select: mockSelect });

      const result = await service.getById(reppinId as any);

      expect(MOCK_REPPIN_MODEL.findById).toHaveBeenCalledWith(reppinId);
      expect(mockSelect).toHaveBeenCalledWith('');
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_REPPIN);
    });

    it('should return a reppin by id with select fields', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const selectFields = ['name', 'image'];
      const mockExec = jest.fn().mockResolvedValue(MOCK_REPPIN);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_REPPIN_MODEL.findById.mockReturnValue({ select: mockSelect });

      const result = await service.getById(reppinId as any, selectFields);

      expect(MOCK_REPPIN_MODEL.findById).toHaveBeenCalledWith(reppinId);
      expect(mockSelect).toHaveBeenCalledWith(selectFields);
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_REPPIN);
    });
  });

  describe('delete', () => {
    it('should delete a reppin successfully for superadmin', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_REPPIN,
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_REPPIN_MODEL.findById.mockReturnValue({ select: mockSelect });
      MOCK_REPPIN_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });
      MOCK_ROLE_SERVICE.isSuperAdmin.mockResolvedValue(true);

      const result = await service.delete(
        reppinId as any,
        MOCK_ROLES.SUPER_ADMIN,
      );

      expect(MOCK_REPPIN_MODEL.findById).toHaveBeenCalledWith(reppinId);
      expect(mockSelect).toHaveBeenCalledWith(['image']);
      expect(MOCK_ROLE_SERVICE.isSuperAdmin).toHaveBeenCalledWith(
        MOCK_ROLES.SUPER_ADMIN,
      );
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'reppin',
        MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      );
      expect(MOCK_REPPIN_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: reppinId,
      });
      expect(result).toBe(true);
    });

    it('should throw ResourceNotFoundError when reppin not found', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_REPPIN_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.delete(reppinId as any, MOCK_ROLES.SUPER_ADMIN),
      ).rejects.toThrow(ResourceNotFoundError);

      expect(MOCK_REPPIN_MODEL.findById).toHaveBeenCalledWith(reppinId);
      expect(mockSelect).toHaveBeenCalledWith(['image']);
    });
  });

  describe('list', () => {
    it('should return paginated reppin list', async () => {
      const mockFilters = { page: 1, limit: 10 };
      const mockResult = { edges: [], pageInfo: {} };
      (paginateWithFilters as jest.Mock).mockResolvedValue(mockResult);

      const result = await service.list(mockFilters);

      expect(paginateWithFilters).toHaveBeenCalledWith(
        MOCK_REPPIN_MODEL,
        mockFilters,
      );
      expect(result).toEqual(mockResult);
    });
  });

  describe('update', () => {
    it('should update a reppin successfully', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const mockExec = jest.fn().mockResolvedValue({
        ...MOCK_REPPIN,
        image: MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
      });
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_REPPIN_MODEL.findById.mockReturnValue({ select: mockSelect });

      const updatedData = { ...MOCK_UPDATE_REPPIN_INPUT };
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(updatedData);
      MOCK_REPPIN_MODEL.findByIdAndUpdate.mockResolvedValue({
        ...MOCK_REPPIN,
        ...updatedData,
      });

      const result = await service.update(
        MOCK_UPDATE_REPPIN_INPUT,
        reppinId as any,
      );

      expect(MOCK_REPPIN_MODEL.findById).toHaveBeenCalledWith(reppinId);
      expect(MOCK_S3_SERVICE.transformUpdateInput).toHaveBeenCalledWith(
        MOCK_UPDATE_REPPIN_INPUT,
        MOCK_IMAGE_URLS.EXAMPLE_IMAGE,
        'reppin',
        MOCK_UPDATE_REPPIN_INPUT.name,
        MOCK_REPPIN.imageSource,
      );
      expect(MOCK_REPPIN_MODEL.findByIdAndUpdate).toHaveBeenCalledWith(
        reppinId,
        updatedData,
        { new: true },
      );
      expect(result).toEqual({ ...MOCK_REPPIN, ...updatedData });
    });

    it('should throw ResourceNotFoundError when reppin not found', async () => {
      const reppinId = MOCK_IDS.REPPIN_ID;
      const mockExec = jest.fn().mockResolvedValue(null);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_REPPIN_MODEL.findById.mockReturnValue({ select: mockSelect });

      await expect(
        service.update(MOCK_UPDATE_REPPIN_INPUT, reppinId as any),
      ).rejects.toThrow(ResourceNotFoundError);

      expect(MOCK_REPPIN_MODEL.findById).toHaveBeenCalledWith(reppinId);
    });
  });

  describe('countDocuments', () => {
    it('should count all documents', async () => {
      MOCK_REPPIN_MODEL.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MOCK_REPPIN_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should count documents with image', async () => {
      MOCK_REPPIN_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments(true);

      expect(MOCK_REPPIN_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(5);
    });
  });

  describe('getBySlug', () => {
    it('should return a reppin by slug', async () => {
      const slug = MOCK_SLUGS.FLIPTOP;
      const mockExec = jest.fn().mockResolvedValue(MOCK_REPPIN);
      MOCK_REPPIN_MODEL.findOne.mockReturnValue({ exec: mockExec });

      const result = await service.getBySlug(slug);

      expect(MOCK_REPPIN_MODEL.findOne).toHaveBeenCalledWith({ slug });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_REPPIN);
    });
  });
});
