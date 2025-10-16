import { MOCK_REPPIN } from '../models/reppin.model.mock';

export const MOCK_REPPIN_SERVICE = {
  create: jest.fn(),
  getById: jest.fn(),
  delete: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
  countDocuments: jest.fn(),
  getBySlug: jest.fn(),
  getByIds: jest.fn(),
};

// Default mock implementations
MOCK_REPPIN_SERVICE.create.mockResolvedValue(MOCK_REPPIN);
MOCK_REPPIN_SERVICE.getById.mockResolvedValue(MOCK_REPPIN);
MOCK_REPPIN_SERVICE.delete.mockResolvedValue(true);
MOCK_REPPIN_SERVICE.list.mockResolvedValue({
  edges: [{ node: MOCK_REPPIN }],
  pageInfo: {
    hasNextPage: false,
    hasPreviousPage: false,
    currentPage: 1,
    totalCount: 5,
    totalPages: 1,
  },
});
MOCK_REPPIN_SERVICE.update.mockResolvedValue(MOCK_REPPIN);
MOCK_REPPIN_SERVICE.countDocuments.mockResolvedValue(5);
MOCK_REPPIN_SERVICE.getBySlug.mockResolvedValue(MOCK_REPPIN);
MOCK_REPPIN_SERVICE.getByIds.mockResolvedValue([MOCK_REPPIN]);
