import { MOCK_LEAGUE, MOCK_LEAGUE_SELECT } from '../models/league.model.mock';

export const MOCK_LEAGUE_SERVICE = {
  create: jest.fn(),
  getById: jest.fn(),
  getAllLeagues: jest.fn(),
  delete: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
  countDocuments: jest.fn(),
  getBySlug: jest.fn(),
};

MOCK_LEAGUE_SERVICE.create.mockResolvedValue(MOCK_LEAGUE);
MOCK_LEAGUE_SERVICE.getById.mockResolvedValue(MOCK_LEAGUE);
MOCK_LEAGUE_SERVICE.getAllLeagues.mockResolvedValue([MOCK_LEAGUE_SELECT]);
MOCK_LEAGUE_SERVICE.delete.mockResolvedValue(true);
MOCK_LEAGUE_SERVICE.list.mockResolvedValue({
  edges: [{ node: MOCK_LEAGUE }],
  pageInfo: { hasNextPage: false, hasPreviousPage: false },
  totalCount: 1,
});
MOCK_LEAGUE_SERVICE.update.mockResolvedValue(MOCK_LEAGUE);
MOCK_LEAGUE_SERVICE.countDocuments.mockResolvedValue(10);
MOCK_LEAGUE_SERVICE.getBySlug.mockResolvedValue(MOCK_LEAGUE);
