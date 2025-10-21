import { isValidIpV6 } from './isValidIpV6.validator';

/**
 * Validates IP addresses (both IPv4 and IPv6)
 * Accepts standard formats and IPv6 in brackets
 *
 * @param ip - The IP address string to validate
 * @returns true if the IP address is valid, false otherwise
 *
 * @example
 * isValidIp('192.168.1.1') // true
 * isValidIp('2001:db8::1') // true
 * isValidIp('[::1]') // true
 * isValidIp('invalid') // false
 */
export function isValidIp(ip: string): boolean {
  if (!ip || typeof ip !== 'string') {
    return false;
  }

  // Remove any whitespace
  const cleanIp = ip.trim();

  // Check for empty string
  if (!cleanIp) {
    return false;
  }

  // Basic IPv4 validation
  const ipv4Regex =
    /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  if (ipv4Regex.test(cleanIp)) {
    return true;
  }

  // Enhanced IPv6 validation that handles compressed notation (::)
  if (isValidIpV6(cleanIp)) {
    return true;
  }

  // Check for IPv6 in brackets format
  if (cleanIp.startsWith('[') && cleanIp.endsWith(']')) {
    const innerIp = cleanIp.slice(1, -1);
    if (isValidIpV6(innerIp)) {
      return true;
    }
  }

  return false;
}
