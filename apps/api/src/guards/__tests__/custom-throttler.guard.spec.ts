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
    it('should track by request.ip', async () => {
      const request = {
        ip: '192.168.1.1',
        headers: {},
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('192.168.1.1');
    });

    it('should ignore client-supplied forwarding headers', async () => {
      const request = {
        ip: '192.168.1.1',
        headers: {
          'x-forwarded-for': '203.0.113.1',
          'x-real-ip': '203.0.113.5',
          'x-client-ip': '203.0.113.6',
          'cf-connecting-ip': '203.0.113.10',
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('192.168.1.1');
    });

    it('should not fall back to headers when request.ip is missing', async () => {
      const request = {
        ip: undefined,
        headers: {
          'x-forwarded-for': '203.0.113.1',
        },
      };

      const result = await guard['getTracker'](request);

      expect(result).toBe('unknown');
    });
  });
});
