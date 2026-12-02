import { IpService } from '../ip.service';

describe('IpService', () => {
  let ipService: IpService;

  beforeEach(() => {
    ipService = new IpService();
  });

  describe('IPv4 addresses', () => {
    it('should extract IPv4 from direct IP', () => {
      const result = ipService.extractClientIp('192.168.1.1', {});

      expect(result).toBe('192.168.1.1');
    });

    it('should return empty string when IP is invalid and no valid headers', () => {
      const result = ipService.extractClientIp('invalid-ip', {});

      expect(result).toBe('');
    });

    it('should extract IPv4 from x-forwarded-for header', () => {
      const headers = {
        'x-forwarded-for': '203.0.113.195, 70.41.3.18',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from x-real-ip header', () => {
      const headers = {
        'x-real-ip': '203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from x-client-ip header', () => {
      const headers = {
        'x-client-ip': '203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from cf-connecting-ip header (Cloudflare)', () => {
      const headers = {
        'cf-connecting-ip': '203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IPv4 from x-cluster-client-ip header', () => {
      const headers = {
        'x-cluster-client-ip': '203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('IPv6 addresses', () => {
    it('should extract IPv6 from direct IP', () => {
      const result = ipService.extractClientIp('2001:db8::1', {});

      expect(result).toBe('2001:db8::1');
    });

    it('should extract compressed IPv6 from direct IP', () => {
      const result = ipService.extractClientIp(
        '2001:db8:85a3::8a2e:370:7334',
        {},
      );

      expect(result).toBe('2001:db8:85a3::8a2e:370:7334');
    });

    it('should extract IPv6 localhost from direct IP', () => {
      const result = ipService.extractClientIp('::1', {});

      expect(result).toBe('::1');
    });

    it('should extract IPv6 unspecified address from direct IP', () => {
      const result = ipService.extractClientIp('::', {});

      expect(result).toBe('::');
    });

    it('should extract IPv6 from x-forwarded-for header', () => {
      const headers = {
        'x-forwarded-for': '2001:db8::1, 203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('2001:db8::1');
    });

    it('should extract IPv6 from x-real-ip header', () => {
      const headers = {
        'x-real-ip': '2001:db8::1',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('2001:db8::1');
    });

    it('should handle mixed IPv4 and IPv6 in x-forwarded-for', () => {
      const headers = {
        'x-forwarded-for': '203.0.113.195, 2001:db8::1, 70.41.3.18',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('Priority order', () => {
    it('should prioritize direct IP over headers', () => {
      const headers = {
        'x-forwarded-for': '203.0.113.195',
        'x-real-ip': '203.0.113.196',
      };

      const result = ipService.extractClientIp('192.168.1.1', headers);

      expect(result).toBe('192.168.1.1');
    });

    it('should prioritize x-forwarded-for over other headers', () => {
      const headers = {
        'x-forwarded-for': '203.0.113.195',
        'x-real-ip': '203.0.113.196',
        'x-client-ip': '203.0.113.197',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });
  });

  describe('Edge cases', () => {
    it('should return empty string when no valid IP found', () => {
      const result = ipService.extractClientIp('', {});

      expect(result).toBe('');
    });

    it('should handle invalid IP addresses in headers and find first valid one', () => {
      const headers = {
        'x-forwarded-for': '203.0.113.195, invalid-ip',
        'x-real-ip': 'invalid-ip',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle headers as arrays', () => {
      const headers = {
        'x-forwarded-for': ['203.0.113.195, 70.41.3.18'],
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should trim whitespace from direct IP', () => {
      const result = ipService.extractClientIp('  203.0.113.195  ', {});

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize x-real-ip over x-client-ip', () => {
      const headers = {
        'x-real-ip': '203.0.113.195',
        'x-client-ip': '203.0.113.196',
        'cf-connecting-ip': '203.0.113.197',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize x-client-ip over cf-connecting-ip', () => {
      const headers = {
        'x-client-ip': '203.0.113.195',
        'cf-connecting-ip': '203.0.113.196',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize cf-connecting-ip over x-cluster-client-ip', () => {
      const headers = {
        'cf-connecting-ip': '203.0.113.195',
        'x-cluster-client-ip': '203.0.113.196',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle headers in Express normalized format', () => {
      const headers = {
        // Express normalizes headers to lowercase
        'x-forwarded-for': '203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle empty string in x-forwarded-for', () => {
      const headers = {
        'x-forwarded-for': '',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('');
    });

    it('should handle only invalid IPs in x-forwarded-for', () => {
      const headers = {
        'x-forwarded-for': 'invalid-ip, another-invalid',
        'x-real-ip': '203.0.113.195',
      };

      const result = ipService.extractClientIp('', headers);

      expect(result).toBe('203.0.113.195');
    });
  });
});
