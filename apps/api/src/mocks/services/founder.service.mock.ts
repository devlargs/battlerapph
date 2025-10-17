import { MOCK_FOUNDER } from '../models/founder.model.mock';

export const MOCK_FOUNDER_SERVICE = {
  create: jest.fn(),
  getById: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  getByIds: jest.fn(),
  founderModel: {} as any, // Add the missing founderModel property
} as any;

MOCK_FOUNDER_SERVICE.create.mockResolvedValue(MOCK_FOUNDER as any);
MOCK_FOUNDER_SERVICE.getById.mockResolvedValue(MOCK_FOUNDER as any);
MOCK_FOUNDER_SERVICE.list.mockResolvedValue({
  edges: [{ node: MOCK_FOUNDER as any }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
});
MOCK_FOUNDER_SERVICE.update.mockResolvedValue(MOCK_FOUNDER as any);
MOCK_FOUNDER_SERVICE.delete.mockResolvedValue(true);
MOCK_FOUNDER_SERVICE.getByIds.mockResolvedValue([MOCK_FOUNDER as any]);
