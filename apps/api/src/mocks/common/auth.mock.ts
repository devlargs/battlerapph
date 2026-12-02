import { UserRole } from 'src/types';
import { MOCK_EMAILS, MOCK_IDS, MOCK_PASSWORDS } from '../constants.mock';

export const MOCK_LOGIN_USER_INPUT = {
  emailAddress: MOCK_EMAILS.TEST_USER,
  password: MOCK_PASSWORDS.PLAIN,
};

export const MOCK_AUTH_RESPONSE = {
  token:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpZCI6InVzZXJfMTIzIiwicm9sZSI6InVzZXIiLCJ1c2VybmFtZSI6ImpvaG5kb2UiLCJuYW1lIjoiSm9obiBEb2UiLCJpYXQiOjE2MzA0NTY3ODksImV4cCI6MTYzMDU0MzE4OX0.mockSignature',
};

export const MOCK_JWT_PAYLOAD = {
  email: MOCK_EMAILS.TEST_USER,
  id: MOCK_IDS.USER_ID,
  role: UserRole.USER,
  username: 'johndoe',
  name: 'John Doe',
};

export const MOCK_INVALID_LOGIN_INPUT = {
  emailAddress: 'invalid@example.com',
  password: 'wrongpassword',
};

export const MOCK_JWT_CONFIG = {
  JWT_SECRET_KEY: 'test-secret-key',
  ENVIRONMENT: 'test',
};
