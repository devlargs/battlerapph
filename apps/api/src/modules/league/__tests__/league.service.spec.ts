import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import {
  ForbiddenError,
  ResourceDeletionError,
  ResourceInUseError,
  ResourceNotFoundError,
} from 'src/types/errors';
import {
  MOCK_BLUR_HASHES,
  MOCK_LEAGUE,
  MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE,
  MOCK_LEAGUE_MODEL,
  MOCK_LEAGUE_SELECT,
  MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
  MOCK_S3_SERVICE,
} from '../../../mocks';
import { S3Service } from '../../s3/s3.service';
import { LeagueFilterInput } from '../league.input';
import { League } from '../league.model';
import { LeagueService } from '../league.service';

jest.mock('src/utils/createUniqueDocument', () => ({
  createUniqueDocument: jest
    .fn()
    .mockImplementation((model, data, key, cleanupCallback) => {
      const instance = model(data);
      return instance.save().catch(async (error) => {
        if (cleanupCallback) {
          await cleanupCallback();
        }
        throw error;
      });
    }),
}));

jest.mock('src/utils/paginateWithFilters', () => ({
  paginateWithFilters: jest.fn().mockResolvedValue({
    edges: [{ node: MOCK_LEAGUE }],
    pageInfo: { hasNextPage: false, hasPreviousPage: false },
    totalCount: 1,
  }),
}));

describe('LeagueService', () => {
  let service: LeagueService;
  let mockEventServiceHelpers: any;

  beforeEach(async () => {
    mockEventServiceHelpers = {
      leagueHasEvent: jest.fn().mockResolvedValue(false),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeagueService,
        {
          provide: getModelToken(League.name),
          useValue: MOCK_LEAGUE_MODEL,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
        {
          provide: 'EventServiceHelpers',
          useValue: mockEventServiceHelpers,
        },
      ],
    }).compile();

    service = module.get<LeagueService>(LeagueService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new league successfully with image', async () => {
      const mockSave = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create(MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE);

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalledWith(
        'https://example.com/source-image.jpg',
        'league',
        'Test League',
      );
      expect(MOCK_LEAGUE_MODEL).toHaveBeenCalledWith({
        ...MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE,
        image: 'https://test-bucket.s3.amazonaws.com/test-image.jpg',
        imageBlurHash: MOCK_BLUR_HASHES.TEST_BLUR_HASH,
      });
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(MOCK_LEAGUE);
    });

    it('should create a new league successfully without image', async () => {
      const inputWithoutImage = {
        ...MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE,
        imageSource: null,
      };
      const mockSave = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.mockReturnValue({ save: mockSave });

      const result = await service.create(inputWithoutImage);

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).not.toHaveBeenCalled();
      expect(MOCK_LEAGUE_MODEL).toHaveBeenCalledWith(inputWithoutImage);
      expect(mockSave).toHaveBeenCalled();
      expect(result).toEqual(MOCK_LEAGUE);
    });

    it('should handle duplicate name error and cleanup uploaded image', async () => {
      const mockSave = jest
        .fn()
        .mockRejectedValue(new Error('Duplicate key error'));
      MOCK_LEAGUE_MODEL.mockReturnValue({ save: mockSave });

      await expect(
        service.create(MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE),
      ).rejects.toThrow('Duplicate key error');

      expect(MOCK_S3_SERVICE.uploadFileFromUrl).toHaveBeenCalled();
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'league',
        'https://test-bucket.s3.amazonaws.com/test-image.jpg',
      );
    });

    it('should validate social media URLs', async () => {
      const inputWithInvalidUrls = {
        ...MOCK_LEAGUE_INPUT_WITH_IMAGE_SOURCE,
        facebook: 'invalid-url',
        instagram: 'invalid-url',
        twitter: 'invalid-url',
        website: 'invalid-url',
      };

      await expect(service.create(inputWithInvalidUrls)).rejects.toThrow();
    });
  });

  describe('getById', () => {
    it('should return league by id', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const result = await service.getById('league_123' as any);

      expect(MOCK_LEAGUE_MODEL.findById).toHaveBeenCalledWith('league_123');
      expect(result).toEqual(MOCK_LEAGUE);
    });

    it('should return league by id with specific fields', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getById('league_123' as any, [
        'name',
        'image',
      ]);

      expect(mockSelect).toHaveBeenCalledWith(['name', 'image']);
      expect(result).toEqual(MOCK_LEAGUE);
    });
  });

  describe('getAllLeagues', () => {
    it('should return all leagues sorted by name', async () => {
      const mockExec = jest.fn().mockResolvedValue([MOCK_LEAGUE_SELECT]);
      const mockSort = jest.fn().mockReturnValue({ exec: mockExec });
      const mockCollation = jest.fn().mockReturnValue({ sort: mockSort });
      const mockSelect = jest
        .fn()
        .mockReturnValue({ collation: mockCollation });
      MOCK_LEAGUE_MODEL.find.mockImplementation(() => ({
        select: mockSelect,
      }));

      const result = await service.getAllLeagues();

      expect(mockSelect).toHaveBeenCalledWith(['name', 'slug']);
      expect(mockCollation).toHaveBeenCalledWith({ locale: 'en', strength: 1 });
      expect(mockSort).toHaveBeenCalledWith({ name: 1 });
      expect(result).toEqual([MOCK_LEAGUE_SELECT]);
    });
  });

  describe('delete', () => {
    it('should delete a league successfully for superadmin', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_LEAGUE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete('league_123', 'superadmin');

      expect(MOCK_LEAGUE_MODEL.findById).toHaveBeenCalledWith('league_123');
      expect(mockEventServiceHelpers.leagueHasEvent).toHaveBeenCalledWith(
        'league_123',
      );
      expect(MOCK_LEAGUE_MODEL.deleteOne).toHaveBeenCalledWith({
        _id: 'league_123',
      });
      expect(result).toBe(true);
    });

    it('should throw ForbiddenError for non-superadmin users', async () => {
      await expect(service.delete('league_123', 'user')).rejects.toThrow(
        ForbiddenError,
      );
    });

    it('should throw ResourceNotFoundError when league not found', async () => {
      const mockExec = jest.fn().mockResolvedValue(null);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      await expect(service.delete('league_123', 'superadmin')).rejects.toThrow(
        ResourceNotFoundError,
      );
    });

    it('should throw ResourceInUseError when league has associated events', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      mockEventServiceHelpers.leagueHasEvent.mockResolvedValue(true);

      await expect(service.delete('league_123', 'superadmin')).rejects.toThrow(
        ResourceInUseError,
      );
    });

    it('should delete image from S3 when league has image', async () => {
      const leagueWithImage = { ...MOCK_LEAGUE, image: 'test-image.jpg' };
      const mockExec = jest.fn().mockResolvedValue(leagueWithImage);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_LEAGUE_MODEL.deleteOne.mockResolvedValue({ deletedCount: 1 });

      await service.delete('league_123', 'superadmin');

      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'league',
        'test-image.jpg',
      );
    });

    it('should throw ResourceDeletionError when deletion fails', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_LEAGUE_MODEL.deleteOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.delete('league_123', 'superadmin')).rejects.toThrow(
        ResourceDeletionError,
      );
    });
  });

  describe('list', () => {
    it('should return paginated leagues with filters', async () => {
      const filters: LeagueFilterInput = { page: 1, limit: 10 };
      const expectedResult = {
        edges: [{ node: MOCK_LEAGUE }],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 1,
      };

      const result = await service.list(filters);

      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should update a league successfully', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_LEAGUE_MODEL.findOneAndUpdate.mockResolvedValue(MOCK_LEAGUE);
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(
        MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
      );

      const result = await service.update(
        MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
        'league_123',
      );

      expect(MOCK_LEAGUE_MODEL.findById).toHaveBeenCalledWith('league_123');
      expect(MOCK_S3_SERVICE.transformUpdateInput).toHaveBeenCalledWith(
        MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
        MOCK_LEAGUE.image,
        'league',
        MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE.name,
        MOCK_LEAGUE.imageSource,
      );
      expect(MOCK_LEAGUE_MODEL.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: 'league_123' },
        MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
        { new: true },
      );
      expect(result).toEqual(MOCK_LEAGUE);
    });

    it('should throw ResourceNotFoundError when league not found', async () => {
      const mockExec = jest.fn().mockResolvedValue(null);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      await expect(
        service.update(MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE, 'league_123'),
      ).rejects.toThrow(ResourceNotFoundError);
    });

    it('should validate social media URLs during update', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));

      const inputWithInvalidUrls = {
        ...MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
        facebook: 'invalid-url',
        instagram: 'invalid-url',
        twitter: 'invalid-url',
        website: 'invalid-url',
      };

      await expect(
        service.update(inputWithInvalidUrls, 'league_123'),
      ).rejects.toThrow();
    });

    it('should handle update error and cleanup uploaded image', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findById.mockImplementation(() => ({
        select: () => ({ exec: mockExec }),
      }));
      MOCK_LEAGUE_MODEL.findOneAndUpdate.mockImplementation(() => {
        throw new Error('Update error');
      });
      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue({
        ...MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE,
        image: 'new-image.jpg',
      });

      await expect(
        service.update(MOCK_LEAGUE_UPDATE_WITH_IMAGE_SOURCE, 'league_123'),
      ).rejects.toThrow('Failed to update league');

      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'league',
        'new-image.jpg',
      );
    });
  });

  describe('countDocuments', () => {
    it('should return total count of leagues', async () => {
      MOCK_LEAGUE_MODEL.countDocuments.mockResolvedValue(10);

      const result = await service.countDocuments();

      expect(MOCK_LEAGUE_MODEL.countDocuments).toHaveBeenCalledWith({});
      expect(result).toBe(10);
    });

    it('should return count of leagues with images', async () => {
      MOCK_LEAGUE_MODEL.countDocuments.mockResolvedValue(5);

      const result = await service.countDocuments(true);

      expect(MOCK_LEAGUE_MODEL.countDocuments).toHaveBeenCalledWith({
        image: { $exists: true, $nin: [null, ''] },
      });
      expect(result).toBe(5);
    });
  });

  describe('getBySlug', () => {
    it('should return league by slug', async () => {
      const mockExec = jest.fn().mockResolvedValue(MOCK_LEAGUE);
      MOCK_LEAGUE_MODEL.findOne.mockReturnValue({
        exec: mockExec,
      });

      const result = await service.getBySlug('test-league');

      expect(MOCK_LEAGUE_MODEL.findOne).toHaveBeenCalledWith({
        slug: 'test-league',
      });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(MOCK_LEAGUE);
    });
  });
});
