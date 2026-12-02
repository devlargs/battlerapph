import { Test, TestingModule } from '@nestjs/testing';
import { RestAuthGuard } from '../rest-auth.guard';

describe('RestAuthGuard', () => {
  let guard: RestAuthGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RestAuthGuard],
    }).compile();

    guard = module.get<RestAuthGuard>(RestAuthGuard);

    jest.clearAllMocks();
  });

  describe('getRequest', () => {
    it('should be defined', () => {
      expect(guard).toBeDefined();
    });

    it('should return request from HTTP context', () => {
      const mockRequest = {
        headers: { authorization: 'Bearer token123' },
        user: { id: 'user_123', role: 'user' },
      };
      const mockHttpContext = {
        getRequest: jest.fn().mockReturnValue(mockRequest),
      };
      const mockExecutionContext = {
        switchToHttp: jest.fn().mockReturnValue(mockHttpContext),
      } as any;

      const result = guard.getRequest(mockExecutionContext);

      expect(mockExecutionContext.switchToHttp).toHaveBeenCalled();
      expect(mockHttpContext.getRequest).toHaveBeenCalled();
      expect(result).toBe(mockRequest);
    });

    it('should handle different request structures', () => {
      const mockRequest = {
        method: 'POST',
        url: '/api/test',
        headers: {
          'content-type': 'application/json',
          authorization: 'Bearer different-token',
        },
        body: { test: 'data' },
        user: { id: 'user_456', role: 'admin' },
      };
      const mockHttpContext = {
        getRequest: jest.fn().mockReturnValue(mockRequest),
      };
      const mockExecutionContext = {
        switchToHttp: jest.fn().mockReturnValue(mockHttpContext),
      } as any;

      const result = guard.getRequest(mockExecutionContext);

      expect(result).toBe(mockRequest);
      expect(result.method).toBe('POST');
      expect(result.headers.authorization).toBe('Bearer different-token');
      expect(result.user.id).toBe('user_456');
    });

    it('should handle requests without user', () => {
      const mockRequest = {
        headers: { authorization: 'Bearer token123' },
      };
      const mockHttpContext = {
        getRequest: jest.fn().mockReturnValue(mockRequest),
      };
      const mockExecutionContext = {
        switchToHttp: jest.fn().mockReturnValue(mockHttpContext),
      } as any;

      const result = guard.getRequest(mockExecutionContext);

      expect(result).toBe(mockRequest);
      expect(result.user).toBeUndefined();
    });

    it('should call switchToHttp on execution context', () => {
      const mockRequest = { user: { id: 'user_789' } };
      const mockHttpContext = {
        getRequest: jest.fn().mockReturnValue(mockRequest),
      };
      const switchToHttpSpy = jest.fn().mockReturnValue(mockHttpContext);
      const mockExecutionContext = {
        switchToHttp: switchToHttpSpy,
      } as any;

      guard.getRequest(mockExecutionContext);

      expect(switchToHttpSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle empty request', () => {
      const mockRequest = null;
      const mockHttpContext = {
        getRequest: jest.fn().mockReturnValue(mockRequest),
      };
      const mockExecutionContext = {
        switchToHttp: jest.fn().mockReturnValue(mockHttpContext),
      } as any;

      const result = guard.getRequest(mockExecutionContext);

      expect(result).toBeNull();
    });
  });
});
