import { mockUser } from '../models/user.model.mock';

export const mockUserService = {
  getById: jest.fn().mockResolvedValue(mockUser),
  list: jest.fn().mockResolvedValue({
    edges: [{ node: mockUser }],
    pageInfo: { hasNextPage: false, hasPreviousPage: false },
    totalCount: 1,
  }),
  create: jest.fn().mockResolvedValue(mockUser),
  delete: jest.fn().mockResolvedValue(true),
  update: jest.fn().mockResolvedValue(mockUser),
  getByEmail: jest.fn().mockResolvedValue(mockUser),
  countDocuments: jest.fn().mockResolvedValue(10),
};
