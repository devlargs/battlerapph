import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MOCK_JWT_CONFIG, MOCK_JWT_PAYLOAD } from 'src/mocks';
import { JwtStrategy } from '../jwt.strategy';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let mockConfigService: any;

  beforeEach(async () => {
    mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        return MOCK_JWT_CONFIG[key as keyof typeof MOCK_JWT_CONFIG];
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  describe('constructor', () => {
    it('should be defined', () => {
      expect(strategy).toBeDefined();
    });

    it('should have called configService.get with JWT_SECRET_KEY during initialization', () => {
      expect(mockConfigService.get).toHaveBeenCalledWith('JWT_SECRET_KEY');
    });
  });

  describe('validate', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should return the payload when validation is successful', async () => {
      const result = await strategy.validate(MOCK_JWT_PAYLOAD);

      expect(result).toEqual(MOCK_JWT_PAYLOAD);
    });

    it('should return payload with all required fields', async () => {
      const result = await strategy.validate(MOCK_JWT_PAYLOAD);

      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('role');
      expect(result).toHaveProperty('username');
      expect(result).toHaveProperty('name');
    });

    it('should handle different payload structures', async () => {
      const customPayload = {
        email: 'custom@example.com',
        id: 'custom_123',
        role: 'admin',
        username: 'customuser',
        name: 'Custom User',
      };

      const result = await strategy.validate(customPayload);

      expect(result).toEqual(customPayload);
    });

    it('should return payload unchanged', async () => {
      const originalPayload = MOCK_JWT_PAYLOAD;
      const result = await strategy.validate(originalPayload);

      expect(result).toBe(originalPayload);
      expect(result).toEqual(originalPayload);
    });
  });
});
