import { ExecutionContext } from '@nestjs/common';
import { ClientIp } from '../ip.decorator';

describe('ClientIp Decorator', () => {
  let mockExecutionContext: Partial<ExecutionContext>;

  beforeEach(() => {
    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnThis(),
      getRequest: jest.fn(),
    };
  });

  describe('IPv4 addresses', () => {
    it('should extract IPv4 from request.ip', () => {
      const mockRequest = {
        ip: '192.168.1.1',
        connection: { remoteAddress: '10.0.0.1' },
        headers: {},
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('192.168.1.1');
    });

    it('should extract IPv4 from connection.remoteAddress when request.ip is invalid', () => {
      const mockRequest = {
        ip: 'invalid-ip',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('192.168.1.1');
    });

    it('should extract IPv4 from x-forwarded-for header', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195, 70.41.3.18',
        },
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('2001:db8::1');
    });

    it('should extract compressed IPv6 from request.ip', () => {
      const mockRequest = {
        ip: '2001:db8:85a3::8a2e:370:7334',
        connection: { remoteAddress: '::1' },
        headers: {},
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('2001:db8:85a3::8a2e:370:7334');
    });

    it('should extract IPv6 localhost from request.ip', () => {
      const mockRequest = {
        ip: '::1',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('::1');
    });

    it('should extract IPv6 unspecified address from request.ip', () => {
      const mockRequest = {
        ip: '::',
        connection: { remoteAddress: '192.168.1.1' },
        headers: {},
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('');
    });

    it('should handle invalid IP addresses in headers', () => {
      const mockRequest = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': 'invalid-ip, 203.0.113.195',
          'x-real-ip': 'invalid-ip',
        },
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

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

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle whitespace in IP addresses', () => {
      const mockRequest = {
        ip: '  203.0.113.195  ',
        connection: { remoteAddress: '' },
        headers: {},
      };

      (mockExecutionContext.getRequest as jest.Mock).mockReturnValue(
        mockRequest,
      );

      const result = ClientIp(null, mockExecutionContext as ExecutionContext);

      expect(result).toBe('203.0.113.195');
    });
  });
});
