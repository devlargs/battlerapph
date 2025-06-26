import { MOCK_USER } from '../models/user.model.mock';

const MOCK_AUTH_RESPONSE = {
  token: 'mockJwtToken123',
};

export const MOCK_AUTH_SERVICE = {
  validateUser: jest.fn().mockResolvedValue(MOCK_USER),
  login: jest.fn().mockResolvedValue(MOCK_AUTH_RESPONSE),
};
