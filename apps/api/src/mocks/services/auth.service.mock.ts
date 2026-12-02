import { MOCK_USER } from '../models/user.model.mock';

const MOCK_AUTH_RESPONSE = {
  token: 'mockJwtToken123',
  user: MOCK_USER,
};

export const MOCK_AUTH_SERVICE = {
  validateUser: jest.fn().mockResolvedValue(MOCK_USER),
  login: jest.fn().mockResolvedValue(MOCK_AUTH_RESPONSE),
  loginWithGoogle: jest.fn().mockResolvedValue(MOCK_USER),
  signInWithGoogle: jest.fn().mockResolvedValue(MOCK_USER),
  loginUser: jest.fn().mockResolvedValue(MOCK_USER),
  registerUser: jest.fn().mockResolvedValue(MOCK_USER),
};
