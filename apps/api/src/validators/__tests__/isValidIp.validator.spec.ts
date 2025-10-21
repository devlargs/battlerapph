import { isValidIp } from '../isValidIp.validator';

describe('isValidIp', () => {
  describe('IPv4 validation', () => {
    it('should validate standard IPv4 addresses', () => {
      expect(isValidIp('192.168.1.1')).toBe(true);
      expect(isValidIp('10.0.0.1')).toBe(true);
      expect(isValidIp('172.16.0.1')).toBe(true);
      expect(isValidIp('8.8.8.8')).toBe(true);
      expect(isValidIp('127.0.0.1')).toBe(true);
    });

    it('should validate edge case IPv4 addresses', () => {
      expect(isValidIp('0.0.0.0')).toBe(true);
      expect(isValidIp('255.255.255.255')).toBe(true);
      expect(isValidIp('1.2.3.4')).toBe(true);
    });

    it('should reject invalid IPv4 addresses', () => {
      expect(isValidIp('256.1.1.1')).toBe(false);
      expect(isValidIp('192.168.1')).toBe(false);
      expect(isValidIp('192.168.1.1.1')).toBe(false);
      expect(isValidIp('192.168.-1.1')).toBe(false);
      expect(isValidIp('192.168.1.999')).toBe(false);
    });
  });

  describe('IPv6 validation', () => {
    it('should validate standard IPv6 addresses', () => {
      expect(isValidIp('2001:db8:85a3:0:0:8a2e:370:7334')).toBe(true);
      expect(isValidIp('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true);
      expect(isValidIp('fe80:0000:0000:0000:0204:61ff:fe9d:f156')).toBe(true);
    });

    it('should validate compressed IPv6 addresses', () => {
      expect(isValidIp('2001:db8:85a3::8a2e:370:7334')).toBe(true);
      expect(isValidIp('2001:db8::1')).toBe(true);
      expect(isValidIp('::1')).toBe(true);
      expect(isValidIp('::')).toBe(true);
      expect(isValidIp('fe80::1')).toBe(true);
    });

    it('should validate IPv6 addresses in brackets', () => {
      expect(isValidIp('[2001:db8::1]')).toBe(true);
      expect(isValidIp('[::1]')).toBe(true);
      expect(isValidIp('[fe80::1]')).toBe(true);
    });

    it('should reject invalid IPv6 addresses', () => {
      expect(isValidIp('2001:db8::85a3::7334')).toBe(false); // Multiple ::
      expect(isValidIp('2001:db8:85a3:8a2e:370:7334')).toBe(false); // Missing segments
      expect(isValidIp('gggg::1')).toBe(false); // Invalid hex
      expect(isValidIp('2001:db8:85a3:0:0:8a2e:370:7334:extra')).toBe(false); // Too many segments
    });
  });

  describe('input validation', () => {
    it('should handle null and undefined', () => {
      expect(isValidIp(null as any)).toBe(false);
      expect(isValidIp(undefined as any)).toBe(false);
    });

    it('should handle empty strings', () => {
      expect(isValidIp('')).toBe(false);
      expect(isValidIp('   ')).toBe(false);
    });

    it('should handle non-string types', () => {
      expect(isValidIp(123 as any)).toBe(false);
      expect(isValidIp({} as any)).toBe(false);
      expect(isValidIp([] as any)).toBe(false);
    });

    it('should trim whitespace', () => {
      expect(isValidIp('  192.168.1.1  ')).toBe(true);
      expect(isValidIp('  2001:db8::1  ')).toBe(true);
    });

    it('should reject invalid formats', () => {
      expect(isValidIp('not-an-ip')).toBe(false);
      expect(isValidIp('192.168.1.1.2.3')).toBe(false);
      expect(isValidIp('192.168.1')).toBe(false);
    });
  });
});
