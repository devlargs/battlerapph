import { Test, TestingModule } from '@nestjs/testing';
import { IpService } from '../ip.service';

describe('IpService', () => {
  let service: IpService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [IpService],
    }).compile();

    service = module.get<IpService>(IpService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('extractClientIp', () => {
    it('should return direct IP address when valid', () => {
      const ipAddress = '192.168.1.1';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('192.168.1.1');
    });

    it('should extract IP from x-forwarded-for header', () => {
      const ipAddress = '';
      const headers = {
        'x-forwarded-for': '203.0.113.195, 70.41.3.18, 150.172.238.178',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IP from x-real-ip header', () => {
      const ipAddress = '';
      const headers = {
        'x-real-ip': '203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IP from x-client-ip header', () => {
      const ipAddress = '';
      const headers = {
        'x-client-ip': '203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IP from cf-connecting-ip header', () => {
      const ipAddress = '';
      const headers = {
        'cf-connecting-ip': '203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should extract IP from x-cluster-client-ip header', () => {
      const ipAddress = '';
      const headers = {
        'x-cluster-client-ip': '203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should prioritize direct IP over headers', () => {
      const ipAddress = '192.168.1.1';
      const headers = {
        'x-forwarded-for': '203.0.113.195',
        'x-real-ip': '203.0.113.196',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('192.168.1.1');
    });

    it('should handle IPv6 addresses', () => {
      const ipAddress = '2001:db8::1';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('2001:db8::1');
    });

    it('should handle compressed IPv6 addresses', () => {
      const ipAddress = '2001:db8:85a3::8a2e:370:7334';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('2001:db8:85a3::8a2e:370:7334');
    });

    it('should handle IPv6 localhost', () => {
      const ipAddress = '::1';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('::1');
    });

    it('should handle IPv6 unspecified address', () => {
      const ipAddress = '::';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('::');
    });

    it('should handle IPv6 addresses in brackets', () => {
      const ipAddress = '[2001:db8::1]';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('[2001:db8::1]');
    });

    it('should handle IPv6 from x-forwarded-for header', () => {
      const ipAddress = '';
      const headers = {
        'x-forwarded-for': '2001:db8::1, 203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('2001:db8::1');
    });

    it('should handle mixed IPv4 and IPv6 in x-forwarded-for', () => {
      const ipAddress = '';
      const headers = {
        'x-forwarded-for': '203.0.113.195, 2001:db8::1, 70.41.3.18',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should return empty string when no valid IP found', () => {
      const ipAddress = '';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('');
    });

    it('should handle invalid IP addresses', () => {
      const ipAddress = 'invalid-ip';
      const headers = {
        'x-forwarded-for': 'invalid-ip, 203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle headers as arrays', () => {
      const ipAddress = '';
      const headers = {
        'x-forwarded-for': ['203.0.113.195, 70.41.3.18'],
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle empty x-forwarded-for header', () => {
      const ipAddress = '';
      const headers = {
        'x-forwarded-for': '',
        'x-real-ip': '203.0.113.195',
      };

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });

    it('should handle whitespace in IP addresses', () => {
      const ipAddress = '  203.0.113.195  ';
      const headers = {};

      const result = service.extractClientIp(ipAddress, headers);

      expect(result).toBe('203.0.113.195');
    });
  });
});
