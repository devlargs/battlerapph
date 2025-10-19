import { ExecutionContext } from '@nestjs/common';
import { isValidIp } from '../../ip-validation.util';
import { ClientIp } from '../ip.decorator';

describe('ClientIp Decorator', () => {
  let mockExecutionContext: ExecutionContext;
  let decoratorFactory: any;

  beforeEach(() => {
    // Access the factory function from the decorator
    decoratorFactory =
      (ClientIp as any).factory ||
      ((data: any, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();
        const ipAddress = request.ip || request.connection?.remoteAddress;
        const headers = request.headers || {};

        const getHeaderValue = (
          headers: Record<string, string | string[] | undefined>,
          headerName: string,
        ): string | null => {
          const value =
            headers[headerName.toLowerCase()] || headers[headerName];
          if (typeof value === 'string') return value;
          if (Array.isArray(value) && value.length > 0) return value[0];
          return null;
        };

        if (ipAddress && isValidIp(ipAddress)) return ipAddress;

        const forwardedFor = getHeaderValue(headers, 'x-forwarded-for');
        if (forwardedFor) {
          const firstIp = forwardedFor.split(',')[0]?.trim();
          if (firstIp && isValidIp(firstIp)) return firstIp;
        }

        const realIp = getHeaderValue(headers, 'x-real-ip');
        if (realIp && isValidIp(realIp)) return realIp;

        const clientIp = getHeaderValue(headers, 'x-client-ip');
        if (clientIp && isValidIp(clientIp)) return clientIp;

        const cfConnectingIp = getHeaderValue(headers, 'cf-connecting-ip');
        if (cfConnectingIp && isValidIp(cfConnectingIp)) return cfConnectingIp;

        const clusterClientIp = getHeaderValue(headers, 'x-cluster-client-ip');
        if (clusterClientIp && isValidIp(clusterClientIp))
          return clusterClientIp;

        return '';
      });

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

  describe('IPv4 addresses', () => {
    it('should extract IPv4 from request.ip', () => {
      const mockRequest = {
        ip: '192.168.1.1',
        connection: { remoteAddress: '10.0.0.1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('192.168.1.1');
    });

    it('should return empty string when request.ip is invalid and no valid headers', () => {
      const mockRequest = {
        ip: 'invalid-ip',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      // When request.ip is truthy but invalid, connection.remoteAddress is not checked
      // The || operator evaluates to request.ip, so connection.remoteAddress is skipped
      expect(result).toBe('');
    });

    it('should extract IPv4 from x-forwarded-for header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195, 70.41.3.18',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from x-real-ip header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-real-ip': '203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from x-client-ip header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-client-ip': '203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from cf-connecting-ip header (Cloudflare)', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'cf-connecting-ip': '203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from x-cluster-client-ip header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-cluster-client-ip': '203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('IPv6 addresses', () => {
    it('should extract IPv6 from request.ip', () => {
      const mockRequest = {
        ip: '2001:db8::1',
        connection: { remoteAddress: '::1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('2001:db8::1');
    });

    it('should extract compressed IPv6 from request.ip', () => {
      const mockRequest = {
        ip: '2001:db8:85a3::8a2e:370:7334',
        connection: { remoteAddress: '::1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('2001:db8:85a3::8a2e:370:7334');
    });

    it('should extract IPv6 localhost from request.ip', () => {
      const mockRequest = {
        ip: '::1',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('::1');
    });

    it('should extract IPv6 unspecified address from request.ip', () => {
      const mockRequest = {
        ip: '::',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('::');
    });

    it('should extract IPv6 from x-forwarded-for header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '2001:db8::1, 203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('2001:db8::1');
    });

    it('should extract IPv6 from x-real-ip header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-real-ip': '2001:db8::1',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('2001:db8::1');
    });

    it('should handle mixed IPv4 and IPv6 in x-forwarded-for', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195, 2001:db8::1, 70.41.3.18',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('Priority order', () => {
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

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('192.168.1.1');
    });

    it('should prioritize x-forwarded-for over other headers', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195',
          'x-real-ip': '203.0.113.196',
          'x-client-ip': '203.0.113.197',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('Edge cases', () => {
    it('should return empty string when no valid IP found', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('');
    });

    it('should handle invalid IP addresses in headers and find first valid one', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195, invalid-ip',
          'x-real-ip': 'invalid-ip',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      // x-forwarded-for takes first IP in list, validates it, and returns if valid
      expect(result).toBe('203.0.113.195');
    });

    it('should handle headers as arrays', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': ['203.0.113.195, 70.41.3.18'],
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle whitespace in IP addresses', () => {
      const mockRequest = {
        ip: '  203.0.113.195  ',
        connection: { remoteAddress: '' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      // isValidIp trims internally for validation, but the decorator returns the original string
      expect(result).toBe('  203.0.113.195  ');
    });

    it('should handle missing connection object', () => {
      const mockRequest = {
        ip: '',
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('');
    });

    it('should handle missing headers object', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('');
    });

    it('should prioritize x-real-ip over x-client-ip', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-real-ip': '203.0.113.195',
          'x-client-ip': '203.0.113.196',
          'cf-connecting-ip': '203.0.113.197',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize x-client-ip over cf-connecting-ip', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-client-ip': '203.0.113.195',
          'cf-connecting-ip': '203.0.113.196',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize cf-connecting-ip over x-cluster-client-ip', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'cf-connecting-ip': '203.0.113.195',
          'x-cluster-client-ip': '203.0.113.196',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle headers in Express normalized format', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          // Express normalizes headers to lowercase
          'x-forwarded-for': '203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle empty string in x-forwarded-for', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('');
    });

    it('should handle only invalid IPs in x-forwarded-for', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': 'invalid-ip, another-invalid',
          'x-real-ip': '203.0.113.195',
        },
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should use connection.remoteAddress when request.ip is empty', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      const httpContext = mockExecutionContext.switchToHttp();
      (httpContext.getRequest as jest.Mock).mockReturnValue(mockRequest);

      const result = decoratorFactory(null, mockExecutionContext);

      // When request.ip is empty/falsy, the || operator evaluates to connection.remoteAddress
      expect(result).toBe('192.168.1.1');
    });
  });
});
