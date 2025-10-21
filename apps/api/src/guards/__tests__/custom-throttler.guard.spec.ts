import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CustomThrottlerGuard } from '../custom-throttler.guard';

describe('CustomThrottlerGuard', () => {
  let guard: CustomThrottlerGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();

    guard = new CustomThrottlerGuard(
      {
        throttlers: [{ ttl: 60000, limit: 10 }],
        ignoreUserAgents: [],
        skipIf: () => false,
      },
      {
        increment: jest.fn().mockResolvedValue(1),
        getRecord: jest.fn().mockResolvedValue([]),
      } as any,
      reflector,
    );
  });

  describe('getRequestResponse', () => {
    it('should extract request from HTTP context', () => {
      const mockRequest = {
        ip: '127.0.0.1',
        headers: {},
      };
      const mockResponse = {};

      const context = {
        getType: jest.fn().mockReturnValue('http'),
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(mockRequest),
          getResponse: jest.fn().mockReturnValue(mockResponse),
        }),
      } as unknown as ExecutionContext;

      const result = guard['getRequestResponse'](context);

      expect(result.req).toBe(mockRequest);
      expect(result.res).toBe(mockResponse);
    });

    it('should extract request from GraphQL context', () => {
      const mockRequest = {
        ip: '127.0.0.1',
        headers: {},
        res: {},
      };

      const context = {
        getType: jest.fn().mockReturnValue('graphql'),
        switchToHttp: jest.fn(),
        getClass: jest.fn().mockReturnValue({}),
        getHandler: jest.fn().mockReturnValue({}),
        getArgs: jest
          .fn()
          .mockReturnValue([null, null, { req: mockRequest }, null]),
        getArgByIndex: jest.fn((index: number) => {
          if (index === 2) return { req: mockRequest };
          return null;
        }),
      } as unknown as ExecutionContext;

      const result = guard['getRequestResponse'](context);

      expect(result.req).toBe(mockRequest);
    });
  });

  describe('getTracker', () => {
    it('should extract IP from request.ip', async () => {
      const request = {
        ip: '192.168.1.1',
        headers: {},
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('192.168.1.1');
    });

    it('should extract IP from x-forwarded-for header', async () => {
      const request = {
        ip: undefined,
        headers: {
          'x-forwarded-for': '203.0.113.1, 198.51.100.1',
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('203.0.113.1');
    });

    it('should extract IP from x-real-ip header', async () => {
      const request = {
        ip: undefined,
        headers: {
          'x-real-ip': '203.0.113.5',
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('203.0.113.5');
    });

    it('should extract IP from cf-connecting-ip header', async () => {
      const request = {
        ip: undefined,
        headers: {
          'cf-connecting-ip': '203.0.113.10',
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('203.0.113.10');
    });

    it('should return "unknown" when no valid IP is found', async () => {
      const request = {
        ip: undefined,
        headers: {},
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('unknown');
    });

    it('should handle array headers', async () => {
      const request = {
        ip: undefined,
        headers: {
          'x-forwarded-for': ['203.0.113.1', '198.51.100.1'],
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('203.0.113.1');
    });
  });

  describe('extractClientIp', () => {
    it('should prioritize direct IP over headers', async () => {
      const request = {
        ip: '192.168.1.1',
        headers: {
          'x-forwarded-for': '203.0.113.1',
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('192.168.1.1');
    });

    it('should handle connection.remoteAddress', async () => {
      const request = {
        ip: undefined,
        connection: {
          remoteAddress: '192.168.1.5',
        },
        headers: {},
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('192.168.1.5');
    });
  });
});
