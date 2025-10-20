import { extractClientIp, RequestWithIp } from '../extract-client-ip.util';

describe('extractClientIp', () => {
  describe('Direct IP extraction', () => {
    it('should extract IP from request.ip', () => {
      const mockRequest: RequestWithIp = {
        ip: '192.168.1.1',
        connection: { remoteAddress: '10.0.0.1' },
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('192.168.1.1');
    });

    it('should extract IP from connection.remoteAddress when request.ip is empty', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        connection: { remoteAddress: '10.0.0.1' },
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('10.0.0.1');
    });

    it('should handle IPv6 addresses', () => {
      const mockRequest: RequestWithIp = {
        ip: '2001:db8::1',
        connection: { remoteAddress: '::1' },
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('2001:db8::1');
    });

    it('should handle IPv6 addresses from connection', () => {
      const mockRequest: RequestWithIp = {
        connection: { remoteAddress: '::1' },
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('::1');
    });

    it('should trim whitespace from direct IP', () => {
      const mockRequest: RequestWithIp = {
        ip: '  203.0.113.195  ',
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });

    it('should trim whitespace from connection.remoteAddress', () => {
      const mockRequest: RequestWithIp = {
        connection: { remoteAddress: '  10.0.0.1  ' },
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('10.0.0.1');
    });
  });

  describe('Header-based IP extraction', () => {
    it('should extract IP from x-forwarded-for header', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195, 70.41.3.18',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle single IP in x-forwarded-for header', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': '203.0.113.195',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IP from x-real-ip header', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-real-ip': '203.0.113.196',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.196');
    });

    it('should extract IP from x-client-ip header', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-client-ip': '203.0.113.197',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.197');
    });

    it('should extract IP from cf-connecting-ip header (Cloudflare)', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'cf-connecting-ip': '203.0.113.198',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.198');
    });

    it('should extract IP from x-cluster-client-ip header', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-cluster-client-ip': '203.0.113.199',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.199');
    });

    it('should handle header value as array', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': ['203.0.113.195', '70.41.3.18'],
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle lowercase header names', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'X-Forwarded-For': '203.0.113.195',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('Priority order', () => {
    it('should prioritize request.ip over headers', () => {
      const mockRequest: RequestWithIp = {
        ip: '192.168.1.1',
        connection: { remoteAddress: '' },
        headers: {
          'x-forwarded-for': '203.0.113.195',
          'x-real-ip': '203.0.113.196',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('192.168.1.1');
    });

    it('should prioritize connection.remoteAddress over headers', () => {
      const mockRequest: RequestWithIp = {
        connection: { remoteAddress: '10.0.0.1' },
        headers: {
          'x-forwarded-for': '203.0.113.195',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('10.0.0.1');
    });

    it('should prioritize x-forwarded-for over other headers', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': '203.0.113.195',
          'x-real-ip': '203.0.113.196',
          'x-client-ip': '203.0.113.197',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize x-real-ip over x-client-ip', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-real-ip': '203.0.113.196',
          'x-client-ip': '203.0.113.197',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.196');
    });
  });

  describe('Edge cases', () => {
    it('should return empty string when no valid IP found', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        connection: { remoteAddress: '' },
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should handle missing connection object', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {},
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should handle missing headers object', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        connection: { remoteAddress: '' },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should handle empty object', () => {
      const mockRequest: RequestWithIp = {};

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should handle undefined values in headers', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': undefined,
          'x-real-ip': undefined,
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should handle empty array in headers', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': [],
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should handle whitespace in x-forwarded-for', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': '  203.0.113.195  , 70.41.3.18',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('203.0.113.195');
    });

    it('should skip invalid IPs in x-forwarded-for', () => {
      const mockRequest: RequestWithIp = {
        ip: '',
        headers: {
          'x-forwarded-for': 'invalid-ip, 203.0.113.195',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });

    it('should return empty string for invalid IP values', () => {
      const mockRequest: RequestWithIp = {
        ip: 'not-an-ip',
        connection: { remoteAddress: 'also-not-an-ip' },
        headers: {
          'x-forwarded-for': 'invalid',
        },
      };

      const result = extractClientIp(mockRequest);

      expect(result).toBe('');
    });
  });
});
