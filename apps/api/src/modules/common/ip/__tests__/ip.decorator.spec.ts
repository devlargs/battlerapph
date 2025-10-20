import { ExecutionContext } from '@nestjs/common';
import { ClientIp } from '../ip.decorator';

describe('ClientIp Decorator', () => {
  let mockExecutionContext: ExecutionContext;

  beforeEach(() => {
    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn(),
      }),
      getClass: jest.fn(),
      getHandler: jest.fn(),
      getArgs: jest.fn(),
      getArgByIndex: jest.fn(),
      switchToRpc: jest.fn(),
      switchToWs: jest.fn(),
      getType: jest.fn(),
    } as any;
  });

  describe('Basic functionality', () => {
    it('should be a function', () => {
      expect(typeof ClientIp).toBe('function');
    });

    it('should return a decorator function', () => {
      const decorator = ClientIp();
      expect(typeof decorator).toBe('function');
    });

    it('should extract IP from request.ip', () => {
      const mockRequest = {
        ip: '192.168.1.1',
        connection: { remoteAddress: '10.0.0.1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      // Get the decorator function and call it directly
      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('192.168.1.1');
    });

    it('should extract IP from x-forwarded-for header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195, 70.41.3.18',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should return empty string when no valid IP found', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('');
    });

    it('should handle IPv6 addresses', () => {
      const mockRequest = {
        ip: '2001:db8::1',
        connection: { remoteAddress: '::1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('2001:db8::1');
    });

    it('should prioritize request.ip over headers', () => {
      const mockRequest = {
        ip: '192.168.1.1',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195',
          'x-real-ip': '203.0.113.196',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('192.168.1.1');
    });

    it('should handle missing connection object', () => {
      const mockRequest = {
        ip: '',
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('');
    });

    it('should handle missing headers object', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const decoratorFunction = ClientIp();
      const result = decoratorFunction(null, mockExecutionContext);

      expect(result).toBe('');
    });
  });
});
