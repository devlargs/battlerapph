import { isValidIpV6 } from '../isValidIpV6.validator';

describe('isValidIpV6', () => {
  describe('standard IPv6 addresses', () => {
    it('should validate full uncompressed IPv6 addresses', () => {
      expect(isValidIpV6('2001:db8:85a3:0:0:8a2e:370:7334')).toBe(true);
      expect(isValidIpV6('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true);
      expect(isValidIpV6('fe80:0000:0000:0000:0204:61ff:fe9d:f156')).toBe(true);
      expect(isValidIpV6('2001:0db8:0000:0042:0000:8a2e:0370:7334')).toBe(true);
    });

    it('should validate mixed case hexadecimal', () => {
      expect(isValidIpV6('2001:DB8:85A3:0:0:8A2E:370:7334')).toBe(true);
      expect(isValidIpV6('FE80:0000:0000:0000:0204:61FF:FE9D:F156')).toBe(true);
    });
  });

  describe('compressed IPv6 addresses', () => {
    it('should validate addresses with :: compression', () => {
      expect(isValidIpV6('2001:db8:85a3::8a2e:370:7334')).toBe(true);
      expect(isValidIpV6('2001:db8::1')).toBe(true);
      expect(isValidIpV6('fe80::1')).toBe(true);
      expect(isValidIpV6('2001:db8::8a2e:370:7334')).toBe(true);
    });

    it('should validate special compressed addresses', () => {
      expect(isValidIpV6('::1')).toBe(true); // localhost
      expect(isValidIpV6('::')).toBe(true); // unspecified
      expect(isValidIpV6('::ffff:192.0.2.1')).toBe(true); // IPv4-mapped (lenient)
    });

    it('should validate leading and trailing :: compression', () => {
      expect(isValidIpV6('::8a2e:370:7334')).toBe(true);
      expect(isValidIpV6('2001:db8:85a3::')).toBe(true);
    });
  });

  describe('invalid IPv6 addresses', () => {
    it('should reject addresses with multiple :: compressions', () => {
      expect(isValidIpV6('2001:db8::85a3::7334')).toBe(false);
      expect(isValidIpV6('::1::')).toBe(false);
    });

    it('should reject addresses with wrong number of segments', () => {
      expect(isValidIpV6('2001:db8:85a3:8a2e:370:7334')).toBe(false); // Too few
      expect(isValidIpV6('2001:db8:85a3:0:0:8a2e:370:7334:extra')).toBe(false); // Too many
      expect(isValidIpV6('2001')).toBe(false); // Way too few
    });

    it('should reject addresses with invalid hexadecimal', () => {
      expect(isValidIpV6('gggg::1')).toBe(false);
      expect(isValidIpV6('2001:xyz8:85a3::8a2e:370:7334')).toBe(false);
      expect(isValidIpV6('2001:db8:85a3::8a2e:370:733z')).toBe(false);
    });

    it('should reject addresses with segments too long', () => {
      expect(isValidIpV6('2001:db8:85a3:12345::8a2e:370:7334')).toBe(false);
      expect(isValidIpV6('20010:db8:85a3::8a2e:370:7334')).toBe(false);
    });

    it('should reject addresses with invalid colon patterns', () => {
      expect(isValidIpV6('2001:db8:85a3:::8a2e:370:7334')).toBe(false);
      expect(isValidIpV6(':2001:db8:85a3:0:0:8a2e:370:7334')).toBe(false);
      expect(isValidIpV6('2001:db8:85a3:0:0:8a2e:370:7334:')).toBe(false);
    });
  });

  describe('input validation', () => {
    it('should handle null and undefined', () => {
      expect(isValidIpV6(null as any)).toBe(false);
      expect(isValidIpV6(undefined as any)).toBe(false);
    });

    it('should handle empty strings', () => {
      expect(isValidIpV6('')).toBe(false);
      expect(isValidIpV6('   ')).toBe(false);
    });

    it('should handle non-string types', () => {
      expect(isValidIpV6(123 as any)).toBe(false);
      expect(isValidIpV6({} as any)).toBe(false);
      expect(isValidIpV6([] as any)).toBe(false);
    });

    it('should trim whitespace', () => {
      expect(isValidIpV6('  2001:db8::1  ')).toBe(true);
      expect(isValidIpV6('  ::1  ')).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should reject IPv4 addresses', () => {
      expect(isValidIpV6('192.168.1.1')).toBe(false);
      expect(isValidIpV6('10.0.0.1')).toBe(false);
    });

    it('should reject invalid formats', () => {
      expect(isValidIpV6('not-an-ip')).toBe(false);
      expect(isValidIpV6('2001:db8')).toBe(false);
      expect(isValidIpV6('[2001:db8::1]')).toBe(false); // Brackets not handled here
    });
  });
});
