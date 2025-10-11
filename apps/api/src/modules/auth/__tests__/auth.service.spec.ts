import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import {
  MOCK_BCRYPT,
  MOCK_JWT_CONFIG,
  MOCK_LOGIN_USER_INPUT,
  MOCK_USER,
  MOCK_USER_SERVICE,
} from 'src/mocks';
import { UserRole } from 'src/types';
import { RecaptchaService } from '../../common/recaptcha/recaptcha.service';
import { UserService } from '../../user/user.service';
import { AuthService } from '../auth.service';

import '../../../mocks/common/bcrypt.mock';

describe('AuthService', () => {
  let service: AuthService;
  let mockJwtService: any;
  let mockConfigService: any;
  let mockRecaptchaService: any;

  beforeEach(async () => {
    mockJwtService = {
      sign: jest.fn().mockReturnValue('mockJwtToken123'),
    };

    mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      }),
    };

    mockRecaptchaService = {
      verifyToken: jest.fn().mockResolvedValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: MOCK_USER_SERVICE,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: RecaptchaService,
          useValue: mockRecaptchaService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return user when credentials are valid', async () => {
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);
      MOCK_BCRYPT.compare.mockResolvedValue(true);

      const result = await service.validateUser(
        MOCK_LOGIN_USER_INPUT.emailAddress,
        MOCK_LOGIN_USER_INPUT.password,
      );

      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        MOCK_LOGIN_USER_INPUT.emailAddress,
      );
      expect(MOCK_BCRYPT.compare).toHaveBeenCalledWith(
        MOCK_LOGIN_USER_INPUT.password,
        MOCK_USER.password,
      );
      expect(result).toEqual(MOCK_USER);
    });

    it('should return null when user is not found', async () => {
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);

      const result = await service.validateUser(
        MOCK_LOGIN_USER_INPUT.emailAddress,
        MOCK_LOGIN_USER_INPUT.password,
      );

      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        MOCK_LOGIN_USER_INPUT.emailAddress,
      );
      expect(MOCK_BCRYPT.compare).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should return null when password does not match', async () => {
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);
      MOCK_BCRYPT.compare.mockResolvedValue(false);

      const result = await service.validateUser(
        MOCK_LOGIN_USER_INPUT.emailAddress,
        'wrongpassword',
      );

      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        MOCK_LOGIN_USER_INPUT.emailAddress,
      );
      expect(MOCK_BCRYPT.compare).toHaveBeenCalledWith(
        'wrongpassword',
        MOCK_USER.password,
      );
      expect(result).toBeNull();
    });

    it('should return null when both user not found and password is wrong', async () => {
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);

      const result = await service.validateUser(
        'nonexistent@example.com',
        'wrongpassword',
      );

      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        'nonexistent@example.com',
      );
      expect(MOCK_BCRYPT.compare).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return auth response with token for regular user in development environment', async () => {
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'ENVIRONMENT') return 'development';
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      });

      const result = await service.login(MOCK_USER);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: MOCK_USER.emailAddress,
          id: MOCK_USER._id,
          username: MOCK_USER.username,
          name: `${MOCK_USER.firstName} ${MOCK_USER.lastName}`,
        },
        {
          expiresIn: '1h',
        },
      );
      expect(result).toEqual({
        token: 'mockJwtToken123',
      });
    });

    it('should return auth response with token for superadmin user in development environment', async () => {
      const superAdminUser = { ...MOCK_USER, role: UserRole.SUPERADMIN };
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'ENVIRONMENT') return 'development';
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      });

      const result = await service.login(superAdminUser);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: superAdminUser.emailAddress,
          id: superAdminUser._id,
          username: superAdminUser.username,
          name: `${superAdminUser.firstName} ${superAdminUser.lastName}`,
        },
        {
          expiresIn: '1d',
        },
      );
      expect(result).toEqual({
        token: 'mockJwtToken123',
      });
    });

    it('should return auth response with token for regular user in production environment', async () => {
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'ENVIRONMENT') return 'production';
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      });

      const result = await service.login(MOCK_USER);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: MOCK_USER.emailAddress,
          id: MOCK_USER._id,
          username: MOCK_USER.username,
          name: `${MOCK_USER.firstName} ${MOCK_USER.lastName}`,
        },
        {
          expiresIn: '1h',
        },
      );
      expect(result).toEqual({
        token: 'mockJwtToken123',
      });
    });

    it('should return auth response with token for superadmin user in production environment', async () => {
      const superAdminUser = { ...MOCK_USER, role: UserRole.SUPERADMIN };
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'ENVIRONMENT') return 'production';
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      });

      const result = await service.login(superAdminUser);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: superAdminUser.emailAddress,
          id: superAdminUser._id,
          username: superAdminUser.username,
          name: `${superAdminUser.firstName} ${superAdminUser.lastName}`,
        },
        {
          expiresIn: '1h',
        },
      );
      expect(result).toEqual({
        token: 'mockJwtToken123',
      });
    });

    it('should return auth response with token for regular user in test environment', async () => {
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'ENVIRONMENT') return 'test';
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      });

      const result = await service.login(MOCK_USER);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: MOCK_USER.emailAddress,
          id: MOCK_USER._id,
          username: MOCK_USER.username,
          name: `${MOCK_USER.firstName} ${MOCK_USER.lastName}`,
        },
        {
          expiresIn: '1h',
        },
      );
      expect(result).toEqual({
        token: 'mockJwtToken123',
      });
    });

    it('should create correct JWT payload', async () => {
      await service.login(MOCK_USER);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: MOCK_USER.emailAddress,
          id: MOCK_USER._id,
          username: MOCK_USER.username,
          name: `${MOCK_USER.firstName} ${MOCK_USER.lastName}`,
        },
        expect.any(Object),
      );
    });
  });
});
