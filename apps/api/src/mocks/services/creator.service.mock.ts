import { MOCK_CREATOR } from '../models/creator.model.mock';

export const MOCK_CREATOR_SERVICE = {
  create: jest.fn(),
  getById: jest.fn(),
  delete: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
  countDocuments: jest.fn(),
};

MOCK_CREATOR_SERVICE.create.mockResolvedValue(MOCK_CREATOR);
MOCK_CREATOR_SERVICE.getById.mockResolvedValue(MOCK_CREATOR);
MOCK_CREATOR_SERVICE.delete.mockResolvedValue(true);
MOCK_CREATOR_SERVICE.list.mockResolvedValue({
  edges: [{ node: MOCK_CREATOR }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
});
MOCK_CREATOR_SERVICE.update.mockResolvedValue(MOCK_CREATOR);
MOCK_CREATOR_SERVICE.countDocuments.mockResolvedValue(5);
