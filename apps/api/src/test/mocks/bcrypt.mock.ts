jest.mock('bcrypt', () => ({
  __esModule: true,
  default: {
    hash: jest.fn().mockResolvedValue('hashedPassword'),
  },
}));

export const mockBcrypt = {
  hash: jest.fn().mockResolvedValue('hashedPassword'),
};
