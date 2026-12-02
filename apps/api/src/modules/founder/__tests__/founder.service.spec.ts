import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_S3_SERVICE } from 'src/mocks/services/s3.service.mock';
import { S3Service } from 'src/modules/s3/s3.service';
import * as createUniqueDocumentModule from 'src/utils/createUniqueDocument';
import * as paginateWithFiltersModule from 'src/utils/paginateWithFilters';
import { Founder } from '../founder.model';
import { FounderService } from '../founder.service';

describe('FounderService', () => {
  let service: FounderService;

  const mockFounderModel = jest.fn() as any;

  // Add methods to the mock function
  mockFounderModel.findById = jest.fn();
  mockFounderModel.find = jest.fn();
  mockFounderModel.findOne = jest.fn();
  mockFounderModel.findOneAndUpdate = jest.fn();
  mockFounderModel.deleteOne = jest.fn();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FounderService,
        {
          provide: getModelToken(Founder.name),
          useValue: mockFounderModel,
        },
        {
          provide: S3Service,
          useValue: MOCK_S3_SERVICE,
        },
      ],
    }).compile();

    service = module.get<FounderService>(FounderService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new founder', async () => {
      const input = {
        alias: 'johndoe',
        firstName: 'John',
        lastName: 'Doe',
        facebook: 'https://facebook.com/johndoe',
        createdBy: 'user123',
      };

      const savedFounder = { _id: 'fnd123', ...input };

      // Mock createUniqueDocument utility
      const mockCreateUniqueDocument = jest
        .fn()
        .mockResolvedValue(savedFounder);
      jest
        .spyOn(createUniqueDocumentModule, 'createUniqueDocument')
        .mockImplementation(mockCreateUniqueDocument);

      const result = await service.create(input);

      expect(mockCreateUniqueDocument).toHaveBeenCalledWith(
        mockFounderModel,
        input,
        'alias',
        expect.any(Function),
      );
      expect(result).toEqual(savedFounder);
    });
  });

  describe('getById', () => {
    it('should return founder by id', async () => {
      const founderId = 'fnd123';
      const founder = { _id: founderId, name: 'John Doe' };

      const mockExec = jest.fn().mockResolvedValue(founder);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      mockFounderModel.findById.mockReturnValue({
        select: mockSelect,
      });

      const result = await service.getById(founderId);

      expect(mockFounderModel.findById).toHaveBeenCalledWith(founderId);
      expect(mockSelect).toHaveBeenCalledWith('');
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(founder);
    });

    it('should return founder by id with select fields', async () => {
      const founderId = 'fnd123';
      const selectFields = ['name', 'facebook'];
      const founder = { _id: founderId, name: 'John Doe' };

      const mockExec = jest.fn().mockResolvedValue(founder);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      mockFounderModel.findById.mockReturnValue({
        select: mockSelect,
      });

      const result = await service.getById(founderId, selectFields);

      expect(mockFounderModel.findById).toHaveBeenCalledWith(founderId);
      expect(mockSelect).toHaveBeenCalledWith(selectFields);
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(founder);
    });
  });

  describe('list', () => {
    it('should return paginated founders', async () => {
      const filters = { page: 1, limit: 10, sortBy: 'alias' as const };
      const expectedResult = {
        edges: [],
        pageInfo: { hasNextPage: false, hasPreviousPage: false },
        totalCount: 0,
      };

      // Mock the paginateWithFilters utility
      const mockPaginateWithFilters = jest
        .fn()
        .mockResolvedValue(expectedResult);
      jest
        .spyOn(paginateWithFiltersModule, 'paginateWithFilters')
        .mockImplementation(mockPaginateWithFilters);

      const result = await service.list(filters);

      expect(mockPaginateWithFilters).toHaveBeenCalledWith(
        mockFounderModel,
        filters,
      );
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should update founder by id', async () => {
      const founderId = 'fnd123';
      const input = {
        alias: 'updatedAlias',
        firstName: 'Updated',
        lastName: 'Name',
        updatedBy: 'user123',
      };
      const existingFounder = {
        _id: founderId,
        alias: 'johndoe',
        image: 'old-image.jpg',
        imageSource: 'https://old-source.com/image.jpg',
      };
      const transformedData = { ...input, image: 'new-image.jpg' };
      const updatedFounder = { _id: founderId, ...transformedData };

      const mockExec = jest.fn().mockResolvedValue(existingFounder);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      mockFounderModel.findById.mockReturnValue({
        select: mockSelect,
      });

      MOCK_S3_SERVICE.transformUpdateInput.mockResolvedValue(transformedData);
      mockFounderModel.findOneAndUpdate.mockResolvedValue(updatedFounder);

      const result = await service.update(input, founderId);

      expect(mockFounderModel.findById).toHaveBeenCalledWith(founderId);
      expect(MOCK_S3_SERVICE.transformUpdateInput).toHaveBeenCalledWith(
        input,
        existingFounder.image,
        'founder',
        input.alias,
        existingFounder.imageSource,
      );
      expect(mockFounderModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: founderId },
        transformedData,
        { new: true },
      );
      expect(result).toEqual(updatedFounder);
    });
  });

  describe('delete', () => {
    it('should delete founder by id and delete image from S3', async () => {
      const founderId = 'fnd123';
      const founder = { _id: founderId, image: 'founder-image.jpg' };

      const mockExec = jest.fn().mockResolvedValue(founder);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      mockFounderModel.findById.mockReturnValue({
        select: mockSelect,
      });

      mockFounderModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(founderId);

      expect(mockFounderModel.findById).toHaveBeenCalledWith(founderId);
      expect(MOCK_S3_SERVICE.deleteFile).toHaveBeenCalledWith(
        'founder',
        founder.image,
      );
      expect(mockFounderModel.deleteOne).toHaveBeenCalledWith({
        _id: founderId,
      });
      expect(result).toBe(true);
    });

    it('should return false when founder not found', async () => {
      const founderId = 'fnd123';
      const founder = { _id: founderId, image: null };

      const mockExec = jest.fn().mockResolvedValue(founder);
      const mockSelect = jest.fn().mockReturnValue({ exec: mockExec });
      mockFounderModel.findById.mockReturnValue({
        select: mockSelect,
      });

      mockFounderModel.deleteOne.mockResolvedValue({ deletedCount: 0 });

      const result = await service.delete(founderId);

      expect(mockFounderModel.deleteOne).toHaveBeenCalledWith({
        _id: founderId,
      });
      expect(result).toBe(false);
    });
  });

  describe('getByIds', () => {
    it('should return founders by array of ids', async () => {
      const ids = ['fnd123', 'fnd456'];
      const founders = [
        { _id: 'fnd123', name: 'John Doe' },
        { _id: 'fnd456', name: 'Jane Smith' },
      ];

      const mockExec = jest.fn().mockResolvedValue(founders);
      mockFounderModel.find.mockReturnValue({ exec: mockExec });

      const result = await service.getByIds(ids);

      expect(mockFounderModel.find).toHaveBeenCalledWith({ _id: { $in: ids } });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(founders);
    });
  });

  describe('getBySlug', () => {
    it('should return founder by slug', async () => {
      const slug = 'john-doe';
      const founder = { _id: 'fnd123', alias: 'John Doe', slug };

      const mockExec = jest.fn().mockResolvedValue(founder);
      mockFounderModel.findOne.mockReturnValue({ exec: mockExec });

      const result = await service.getBySlug(slug);

      expect(mockFounderModel.findOne).toHaveBeenCalledWith({ slug });
      expect(mockExec).toHaveBeenCalled();
      expect(result).toEqual(founder);
    });

    it('should return null when founder not found', async () => {
      const slug = 'non-existent-slug';

      const mockExec = jest.fn().mockResolvedValue(null);
      mockFounderModel.findOne.mockReturnValue({ exec: mockExec });

      const result = await service.getBySlug(slug);

      expect(mockFounderModel.findOne).toHaveBeenCalledWith({ slug });
      expect(result).toBeNull();
    });
  });
});
