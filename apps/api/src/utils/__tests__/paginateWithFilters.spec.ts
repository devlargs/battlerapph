import { paginateWithFilters } from '../paginateWithFilters';

describe('paginateWithFilters', () => {
  let mockModel: any;

  beforeEach(() => {
    mockModel = {
      find: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      collation: jest.fn().mockReturnThis(),
      exec: jest.fn(),
      countDocuments: jest.fn(),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should apply customQuery to filter archived items', async () => {
    const mockDocs = [
      { _id: 'ctc_1', archived: false, firstName: 'John' },
      { _id: 'ctc_2', archived: false, firstName: 'Jane' },
    ];

    mockModel.exec.mockResolvedValue(mockDocs);
    mockModel.countDocuments.mockResolvedValue(2);

    const filters = {
      page: 1,
      limit: 10,
      customQuery: { archived: false },
    };

    const result = await paginateWithFilters(mockModel, filters);

    expect(mockModel.find).toHaveBeenCalledWith({ archived: false });
    expect(result.edges).toHaveLength(2);
    expect(result.pageInfo.totalCount).toBe(2);
  });

  it('should merge customQuery with field filters', async () => {
    const mockDocs = [{ _id: 'ctc_1', archived: false, firstName: 'John' }];

    mockModel.exec.mockResolvedValue(mockDocs);
    mockModel.countDocuments.mockResolvedValue(1);

    const filters = {
      page: 1,
      limit: 10,
      firstName: { equals: 'John' },
      customQuery: { archived: false },
    };

    await paginateWithFilters(mockModel, filters);

    expect(mockModel.find).toHaveBeenCalledWith({
      firstName: { $eq: 'John' },
      archived: false,
    });
  });

  it('should work without customQuery', async () => {
    const mockDocs = [{ _id: 'ctc_1', firstName: 'John' }];

    mockModel.exec.mockResolvedValue(mockDocs);
    mockModel.countDocuments.mockResolvedValue(1);

    const filters = {
      page: 1,
      limit: 10,
    };

    const result = await paginateWithFilters(mockModel, filters);

    expect(mockModel.find).toHaveBeenCalledWith({});
    expect(result.edges).toHaveLength(1);
  });

  it('should handle pagination correctly', async () => {
    const mockDocs = [{ _id: 'ctc_1' }];

    mockModel.exec.mockResolvedValue(mockDocs);
    mockModel.countDocuments.mockResolvedValue(25);

    const filters = {
      page: 2,
      limit: 10,
      customQuery: { archived: false },
    };

    const result = await paginateWithFilters(mockModel, filters);

    expect(mockModel.skip).toHaveBeenCalledWith(10);
    expect(mockModel.limit).toHaveBeenCalledWith(10);
    expect(result.pageInfo).toEqual({
      hasNextPage: true,
      hasPreviousPage: true,
      totalPages: 3,
      totalCount: 25,
      currentPage: 2,
    });
  });
});
