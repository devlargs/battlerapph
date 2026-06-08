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
          expiresIn: '1d',
        },
      );
      expect(result).toEqual({
        token: 'mockJwtToken123',
      });
    });

    it('should return auth response with a 1d token for admin user', async () => {
      const adminUser = { ...MOCK_USER, role: UserRole.ADMIN };
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'ENVIRONMENT') return 'production';
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      });

      const result = await service.login(adminUser);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          email: adminUser.emailAddress,
          id: adminUser._id,
          username: adminUser.username,
          name: `${adminUser.firstName} ${adminUser.lastName}`,
        },
        {
          expiresIn: '1d',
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

  describe('loginUser', () => {
    it('should login user successfully with valid captcha', async () => {
      const emailAddress = 'test@example.com';
      const password = 'password123';
      const captchaToken = 'valid-captcha-token';
      const ipAddress = '127.0.0.1';

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);
      MOCK_BCRYPT.compare.mockResolvedValue(true);

      const result = await service.loginUser(
        emailAddress,
        password,
        captchaToken,
        ipAddress,
      );

      expect(mockRecaptchaService.verifyToken).toHaveBeenCalledWith(
        captchaToken,
      );
      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(emailAddress);
      expect(result).toEqual(MOCK_USER);
    });

    it('should login user successfully without IP address', async () => {
      const emailAddress = 'test@example.com';
      const password = 'password123';
      const captchaToken = 'valid-captcha-token';

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);
      MOCK_BCRYPT.compare.mockResolvedValue(true);

      const result = await service.loginUser(
        emailAddress,
        password,
        captchaToken,
      );

      expect(mockRecaptchaService.verifyToken).toHaveBeenCalledWith(
        captchaToken,
      );
      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(emailAddress);
      expect(result).toEqual(MOCK_USER);
    });

    it('should throw BadRequestException when captcha is invalid', async () => {
      const emailAddress = 'test@example.com';
      const password = 'password123';
      const captchaToken = 'invalid-captcha-token';
      const ipAddress = '127.0.0.1';

      mockRecaptchaService.verifyToken.mockResolvedValue(false);

      await expect(
        service.loginUser(emailAddress, password, captchaToken, ipAddress),
      ).rejects.toThrow('Invalid captcha token');
    });

    it('should return null when credentials are invalid', async () => {
      const emailAddress = 'test@example.com';
      const password = 'wrongpassword';
      const captchaToken = 'valid-captcha-token';
      const ipAddress = '127.0.0.1';

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);

      const result = await service.loginUser(
        emailAddress,
        password,
        captchaToken,
        ipAddress,
      );

      expect(result).toBeNull();
    });
  });

  describe('registerUser', () => {
    it('should register user successfully', async () => {
      const input = {
        emailAddress: 'newuser@example.com',
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
        confirmPassword: 'password123',
        username: 'newuser',
        captchaToken: 'valid-captcha-token',
        ipAddress: '127.0.0.1',
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);
      MOCK_USER_SERVICE.getByUsername = jest.fn().mockResolvedValue(null);
      MOCK_USER_SERVICE.createSelfRegisteredUser = jest
        .fn()
        .mockResolvedValue(MOCK_USER);
      MOCK_BCRYPT.hash.mockResolvedValue('hashedPassword');

      const result = await service.registerUser(input);

      expect(mockRecaptchaService.verifyToken).toHaveBeenCalledWith(
        input.captchaToken,
      );
      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        input.emailAddress,
      );
      expect(MOCK_USER_SERVICE.getByUsername).toHaveBeenCalledWith(
        input.username,
      );
      expect(MOCK_BCRYPT.hash).toHaveBeenCalledWith(
        input.password,
        expect.any(Number),
      );
      expect(result).toEqual(MOCK_USER);
    });

    it('should throw BadRequestException when captcha is invalid', async () => {
      const input = {
        emailAddress: 'newuser@example.com',
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
        confirmPassword: 'password123',
        username: 'newuser',
        captchaToken: 'invalid-captcha-token',
        ipAddress: '127.0.0.1',
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(false);

      await expect(service.registerUser(input)).rejects.toThrow(
        'Invalid captcha token',
      );
    });

    it('should throw BadRequestException when email already exists', async () => {
      const input = {
        emailAddress: 'existing@example.com',
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
        confirmPassword: 'password123',
        username: 'newuser',
        captchaToken: 'valid-captcha-token',
        ipAddress: '127.0.0.1',
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);

      await expect(service.registerUser(input)).rejects.toThrow(
        'Email address already exists',
      );
    });

    it('should throw BadRequestException when passwords do not match', async () => {
      const input = {
        emailAddress: 'newuser@example.com',
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
        confirmPassword: 'password456',
        username: 'newuser',
        captchaToken: 'valid-captcha-token',
        ipAddress: '127.0.0.1',
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);

      await expect(service.registerUser(input)).rejects.toThrow(
        'Passwords do not match',
      );
    });

    it('should throw BadRequestException when username already exists', async () => {
      const input = {
        emailAddress: 'newuser@example.com',
        firstName: 'New',
        lastName: 'User',
        password: 'password123',
        confirmPassword: 'password123',
        username: 'existinguser',
        captchaToken: 'valid-captcha-token',
        ipAddress: '127.0.0.1',
      };

      mockRecaptchaService.verifyToken.mockResolvedValue(true);
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);
      MOCK_USER_SERVICE.getByUsername = jest.fn().mockResolvedValue(MOCK_USER);

      await expect(service.registerUser(input)).rejects.toThrow(
        'Username already exists',
      );
    });
  });

  describe('loginWithGoogle', () => {
    let mockGoogleClient: any;

    beforeEach(() => {
      mockGoogleClient = {
        verifyIdToken: jest.fn(),
      };
      jest
        .spyOn(service as any, 'getGoogleClient')
        .mockReturnValue(mockGoogleClient);
    });

    it('should login existing user with valid Google token', async () => {
      const idToken = 'valid-google-token';
      const ipAddress = '127.0.0.1';
      const mockPayload = {
        email: 'test@example.com',
        given_name: 'John',
        family_name: 'Doe',
        picture: 'https://example.com/picture.jpg',
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);

      const result = await service.loginWithGoogle(idToken, ipAddress);

      expect(mockGoogleClient.verifyIdToken).toHaveBeenCalledWith({
        idToken,
        audience: mockConfigService.get('GOOGLE_CLIENT_ID'),
      });
      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        'test@example.com',
      );
      expect(result).toEqual(MOCK_USER);
    });

    it('should login user without IP address', async () => {
      const idToken = 'valid-google-token';
      const mockPayload = {
        email: 'test@example.com',
        given_name: 'John',
        family_name: 'Doe',
        picture: 'https://example.com/picture.jpg',
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);

      const result = await service.loginWithGoogle(idToken);

      expect(mockGoogleClient.verifyIdToken).toHaveBeenCalledWith({
        idToken,
        audience: mockConfigService.get('GOOGLE_CLIENT_ID'),
      });
      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        'test@example.com',
      );
      expect(result).toEqual(MOCK_USER);
    });

    it('should return null when Google token has no email', async () => {
      const idToken = 'invalid-google-token';
      const ipAddress = '127.0.0.1';
      const mockPayload = {
        sub: '123456789',
        // no email
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });

      const result = await service.loginWithGoogle(idToken, ipAddress);

      expect(mockGoogleClient.verifyIdToken).toHaveBeenCalledWith({
        idToken,
        audience: mockConfigService.get('GOOGLE_CLIENT_ID'),
      });
      expect(MOCK_USER_SERVICE.getByEmail).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should return null when user does not exist', async () => {
      const idToken = 'valid-google-token';
      const ipAddress = '127.0.0.1';
      const mockPayload = {
        email: 'nonexistent@example.com',
        given_name: 'John',
        family_name: 'Doe',
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);

      const result = await service.loginWithGoogle(idToken, ipAddress);

      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        'nonexistent@example.com',
      );
      expect(result).toBeNull();
    });

    it('should return null when payload is null', async () => {
      const idToken = 'invalid-google-token';
      const ipAddress = '127.0.0.1';

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(null),
      });

      const result = await service.loginWithGoogle(idToken, ipAddress);

      expect(MOCK_USER_SERVICE.getByEmail).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('signInWithGoogle', () => {
    let mockGoogleClient: any;

    beforeEach(() => {
      mockGoogleClient = {
        verifyIdToken: jest.fn(),
      };
      jest
        .spyOn(service as any, 'getGoogleClient')
        .mockReturnValue(mockGoogleClient);
    });

    it('should create new user with valid Google token', async () => {
      const idToken = 'valid-google-token';
      const ipAddress = '192.168.1.1';
      const mockPayload = {
        email: 'newuser@example.com',
        given_name: 'John',
        family_name: 'Doe',
        picture: 'https://example.com/picture.jpg',
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);
      MOCK_USER_SERVICE.createFromAuthProvider = jest
        .fn()
        .mockResolvedValue(MOCK_USER);

      const result = await service.signInWithGoogle(idToken, ipAddress);

      expect(mockGoogleClient.verifyIdToken).toHaveBeenCalledWith({
        idToken,
        audience: mockConfigService.get('GOOGLE_CLIENT_ID'),
      });
      expect(MOCK_USER_SERVICE.getByEmail).toHaveBeenCalledWith(
        'newuser@example.com',
      );
      expect(MOCK_USER_SERVICE.createFromAuthProvider).toHaveBeenCalledWith({
        emailAddress: 'newuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        image: 'https://example.com/picture.jpg',
        signedInVia: 'GOOGLE',
        ipAddress,
      });
      expect(result).toEqual(MOCK_USER);
    });

    it('should create new user with empty names when not provided', async () => {
      const idToken = 'valid-google-token';
      const mockPayload = {
        email: 'newuser@example.com',
        // no given_name or family_name
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);
      MOCK_USER_SERVICE.createFromAuthProvider = jest
        .fn()
        .mockResolvedValue(MOCK_USER);

      const result = await service.signInWithGoogle(idToken);

      expect(MOCK_USER_SERVICE.createFromAuthProvider).toHaveBeenCalledWith({
        emailAddress: 'newuser@example.com',
        firstName: '',
        lastName: '',
        image: '',
        signedInVia: 'GOOGLE',
        ipAddress: undefined,
      });
      expect(result).toEqual(MOCK_USER);
    });

    it('should throw BadRequestException when user already exists', async () => {
      const idToken = 'valid-google-token';
      const mockPayload = {
        email: 'existing@example.com',
        given_name: 'John',
        family_name: 'Doe',
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(MOCK_USER);

      await expect(service.signInWithGoogle(idToken)).rejects.toThrow(
        'User already exists. Please use login instead.',
      );
      expect(MOCK_USER_SERVICE.createFromAuthProvider).not.toHaveBeenCalled();
    });

    it('should return null when Google token has no email', async () => {
      const idToken = 'invalid-google-token';
      const mockPayload = {
        sub: '123456789',
        // no email
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });

      const result = await service.signInWithGoogle(idToken);

      expect(MOCK_USER_SERVICE.getByEmail).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should return null when payload is null', async () => {
      const idToken = 'invalid-google-token';

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(null),
      });

      const result = await service.signInWithGoogle(idToken);

      expect(MOCK_USER_SERVICE.getByEmail).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should create user without ipAddress when not provided', async () => {
      const idToken = 'valid-google-token';
      const mockPayload = {
        email: 'newuser@example.com',
        given_name: 'Jane',
        family_name: 'Smith',
        picture: 'https://example.com/jane.jpg',
      };

      mockGoogleClient.verifyIdToken.mockResolvedValue({
        getPayload: jest.fn().mockReturnValue(mockPayload),
      });
      MOCK_USER_SERVICE.getByEmail.mockResolvedValue(null);
      MOCK_USER_SERVICE.createFromAuthProvider = jest
        .fn()
        .mockResolvedValue(MOCK_USER);

      const result = await service.signInWithGoogle(idToken);

      expect(MOCK_USER_SERVICE.createFromAuthProvider).toHaveBeenCalledWith({
        emailAddress: 'newuser@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        image: 'https://example.com/jane.jpg',
        signedInVia: 'GOOGLE',
        ipAddress: undefined,
      });
      expect(result).toEqual(MOCK_USER);
    });
  });
});
