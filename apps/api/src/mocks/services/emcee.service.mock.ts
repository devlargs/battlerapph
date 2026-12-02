import { MOCK_EMCEE } from '../models/emcee.model.mock';

export const MOCK_EMCEE_SERVICE = {
  create: jest.fn(),
  getById: jest.fn(),
  delete: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
  countDocuments: jest.fn(),
  getBySlug: jest.fn(),
  getByIds: jest.fn(),
};

MOCK_EMCEE_SERVICE.create.mockResolvedValue(MOCK_EMCEE);
MOCK_EMCEE_SERVICE.getById.mockResolvedValue(MOCK_EMCEE);
MOCK_EMCEE_SERVICE.delete.mockResolvedValue(true);
MOCK_EMCEE_SERVICE.list.mockResolvedValue({
  edges: [{ node: MOCK_EMCEE }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
});
MOCK_EMCEE_SERVICE.update.mockResolvedValue(MOCK_EMCEE);
MOCK_EMCEE_SERVICE.countDocuments.mockResolvedValue(5);
MOCK_EMCEE_SERVICE.getBySlug.mockResolvedValue(MOCK_EMCEE);
MOCK_EMCEE_SERVICE.getByIds.mockResolvedValue([MOCK_EMCEE]);
