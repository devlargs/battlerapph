import { getHeaderValue } from '../getHeaderValue';

describe('getHeaderValue', () => {
  describe('string headers', () => {
    it('should return string value for lowercase header name', () => {
      const headers = {
        'x-forwarded-for': '192.168.1.1',
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe('192.168.1.1');
    });

    it('should return string value for mixed case header name', () => {
      const headers = {
        'X-Forwarded-For': '192.168.1.1',
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe('192.168.1.1');
    });

    it('should return string value for uppercase header name', () => {
      const headers = {
        'X-FORWARDED-FOR': '192.168.1.1',
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe('192.168.1.1');
    });
  });

  describe('array headers', () => {
    it('should return first value from array', () => {
      const headers = {
        'x-forwarded-for': ['192.168.1.1', '10.0.0.1'],
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe('192.168.1.1');
    });

    it('should return null for empty array', () => {
      const headers = {
        'x-forwarded-for': [],
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe(null);
    });
  });

  describe('missing headers', () => {
    it('should return null for missing header', () => {
      const headers = {
        'x-real-ip': '192.168.1.1',
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe(null);
    });

    it('should return null for undefined value', () => {
      const headers = {
        'x-forwarded-for': undefined,
      };
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe(null);
    });

    it('should return null for empty headers object', () => {
      const headers = {};
      expect(getHeaderValue(headers, 'x-forwarded-for')).toBe(null);
    });
  });

  describe('case-insensitive lookup', () => {
    it('should find header with different casing', () => {
      const headers = {
        'Content-Type': 'application/json',
      };
      expect(getHeaderValue(headers, 'content-type')).toBe('application/json');
      expect(getHeaderValue(headers, 'CONTENT-TYPE')).toBe('application/json');
      expect(getHeaderValue(headers, 'CoNtEnT-tYpE')).toBe('application/json');
    });

    it('should prioritize exact lowercase match', () => {
      const headers = {
        'x-header': 'lowercase',
        'X-Header': 'mixedcase',
      };
      expect(getHeaderValue(headers, 'x-header')).toBe('lowercase');
    });
  });

  describe('common headers', () => {
    it('should handle x-real-ip header', () => {
      const headers = {
        'x-real-ip': '10.0.0.1',
      };
      expect(getHeaderValue(headers, 'x-real-ip')).toBe('10.0.0.1');
    });

    it('should handle cf-connecting-ip header', () => {
      const headers = {
        'cf-connecting-ip': '172.16.0.1',
      };
      expect(getHeaderValue(headers, 'cf-connecting-ip')).toBe('172.16.0.1');
    });

    it('should handle x-cluster-client-ip header', () => {
      const headers = {
        'x-cluster-client-ip': '192.168.1.100',
      };
      expect(getHeaderValue(headers, 'x-cluster-client-ip')).toBe(
        '192.168.1.100',
      );
    });
  });
});
