import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import * as paginateWithFiltersModule from 'src/utils/paginateWithFilters';
import { Founder } from '../founder.model';
import { FounderService } from '../founder.service';

describe('FounderService', () => {
  let service: FounderService;

  const mockFounderModel = jest.fn() as any;

  // Add methods to the mock function
  mockFounderModel.findById = jest.fn();
  mockFounderModel.find = jest.fn();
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
        name: 'John Doe',
        facebook: 'https://facebook.com/johndoe',
        createdBy: 'user123',
      };

      const savedFounder = { _id: 'fnd123', ...input };
      const mockSave = jest.fn().mockResolvedValue(savedFounder);

      mockFounderModel.mockReturnValue({
        save: mockSave,
      });

      const result = await service.create(input);

      expect(mockFounderModel).toHaveBeenCalledWith(input);
      expect(mockSave).toHaveBeenCalled();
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
      const filters = { page: 1, limit: 10, sortBy: 'name' as const };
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
      const input = { name: 'Updated Name', updatedBy: 'user123' };
      const updatedFounder = { _id: founderId, ...input };

      mockFounderModel.findOneAndUpdate.mockResolvedValue(updatedFounder);

      const result = await service.update(input, founderId);

      expect(mockFounderModel.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: founderId },
        input,
        { new: true },
      );
      expect(result).toEqual(updatedFounder);
    });
  });

  describe('delete', () => {
    it('should delete founder by id', async () => {
      const founderId = 'fnd123';
      mockFounderModel.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.delete(founderId);

      expect(mockFounderModel.deleteOne).toHaveBeenCalledWith({
        _id: founderId,
      });
      expect(result).toBe(true);
    });

    it('should return false when founder not found', async () => {
      const founderId = 'fnd123';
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
});
