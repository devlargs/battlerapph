const mockCompare = jest.fn().mockResolvedValue(true);
const mockHash = jest.fn().mockResolvedValue('hashedPassword');

jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    compare: mockCompare,
    hash: mockHash,
  },
  compare: mockCompare,
  hash: mockHash,
}));

export const MOCK_BCRYPT = {
  hash: mockHash,
  compare: mockCompare,
};
