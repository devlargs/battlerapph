import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_AUTH_RESPONSE,
  MOCK_AUTH_SERVICE,
  MOCK_INVALID_LOGIN_INPUT,
  MOCK_LOGIN_USER_INPUT,
  MOCK_USER,
} from 'src/mocks';
import { ValidationError } from 'src/types/errors';
import { AuthResolver } from '../auth.resolver';
import { AuthService } from '../auth.service';

describe('AuthResolver', () => {
  let resolver: AuthResolver;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthResolver,
        {
          provide: AuthService,
          useValue: MOCK_AUTH_SERVICE,
        },
      ],
    }).compile();

    resolver = module.get<AuthResolver>(AuthResolver);

    jest.clearAllMocks();
  });

  describe('loginUser', () => {
    it('should return auth response when login is successful', async () => {
      MOCK_AUTH_SERVICE.validateUser.mockResolvedValue(MOCK_USER);
      MOCK_AUTH_SERVICE.login.mockResolvedValue(MOCK_AUTH_RESPONSE);

      const result = await resolver.loginUser(MOCK_LOGIN_USER_INPUT);

      expect(MOCK_AUTH_SERVICE.validateUser).toHaveBeenCalledWith(
        MOCK_LOGIN_USER_INPUT.emailAddress,
        MOCK_LOGIN_USER_INPUT.password,
      );
      expect(MOCK_AUTH_SERVICE.login).toHaveBeenCalledWith(MOCK_USER);
      expect(result).toEqual(MOCK_AUTH_RESPONSE);
    });

    it('should throw ValidationError when user validation fails', async () => {
      MOCK_AUTH_SERVICE.validateUser.mockResolvedValue(null);

      await expect(
        resolver.loginUser(MOCK_INVALID_LOGIN_INPUT),
      ).rejects.toThrow(ValidationError);
      await expect(
        resolver.loginUser(MOCK_INVALID_LOGIN_INPUT),
      ).rejects.toThrow('Invalid credentials');

      expect(MOCK_AUTH_SERVICE.validateUser).toHaveBeenCalledWith(
        MOCK_INVALID_LOGIN_INPUT.emailAddress,
        MOCK_INVALID_LOGIN_INPUT.password,
      );
      expect(MOCK_AUTH_SERVICE.login).not.toHaveBeenCalled();
    });

    it('should throw ValidationError with correct message when credentials are invalid', async () => {
      MOCK_AUTH_SERVICE.validateUser.mockResolvedValue(null);

      try {
        await resolver.loginUser(MOCK_LOGIN_USER_INPUT);
      } catch (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect(error.message).toBe('Invalid credentials');
      }

      expect(MOCK_AUTH_SERVICE.validateUser).toHaveBeenCalledWith(
        MOCK_LOGIN_USER_INPUT.emailAddress,
        MOCK_LOGIN_USER_INPUT.password,
      );
      expect(MOCK_AUTH_SERVICE.login).not.toHaveBeenCalled();
    });

    it('should validate user before attempting login', async () => {
      MOCK_AUTH_SERVICE.validateUser.mockResolvedValue(MOCK_USER);
      MOCK_AUTH_SERVICE.login.mockResolvedValue(MOCK_AUTH_RESPONSE);

      await resolver.loginUser(MOCK_LOGIN_USER_INPUT);

      expect(MOCK_AUTH_SERVICE.validateUser).toHaveBeenCalled();
      expect(MOCK_AUTH_SERVICE.login).toHaveBeenCalled();
    });
  });
});
