/**
 * Validates IPv6 addresses with support for compressed notation
 *
 * Supports formats:
 * - 2001:db8:85a3::8a2e:370:7334 (compressed)
 * - 2001:db8:85a3:0:0:8a2e:370:7334 (uncompressed)
 * - ::1 (localhost)
 * - :: (unspecified)
 * - ::ffff:192.0.2.1 (IPv4-mapped IPv6)
 *
 * @param ip - The IPv6 address string to validate
 * @returns true if the IPv6 address is valid, false otherwise
 *
 * @example
 * isValidIpV6('2001:db8::1') // true
 * isValidIpV6('::1') // true
 * isValidIpV6('::') // true
 * isValidIpV6('invalid') // false
 */
export function isValidIpV6(ip: string): boolean {
  // Basic checks
  if (!ip || typeof ip !== 'string') {
    return false;
  }

  const cleanIp = ip.trim();
  if (!cleanIp) {
    return false;
  }

  // Handle special cases
  if (cleanIp === '::') {
    return true;
  }
  if (cleanIp === '::1') {
    return true;
  }

  // Reject invalid patterns with 3 or more consecutive colons
  if (/:::/g.test(cleanIp)) {
    return false;
  }

  // Reject patterns starting or ending with single colon (not part of ::)
  if (/^:[^:]/.test(cleanIp) || /[^:]:$/.test(cleanIp)) {
    return false;
  }

  // Count colons to ensure proper format
  const colonCount = (cleanIp.match(/:/g) || []).length;
  const doubleColonCount = (cleanIp.match(/::/g) || []).length;

  // IPv6 should have 7 colons normally, or fewer if compressed with ::
  if (doubleColonCount > 1) {
    return false; // Only one :: allowed
  }

  if (doubleColonCount === 1) {
    // Compressed format - should have 2-7 colons total
    if (colonCount < 2 || colonCount > 7) {
      return false;
    }
  } else {
    // Non-compressed format - should have exactly 7 colons
    if (colonCount !== 7) {
      return false;
    }
  }

  // Split by : and validate each part
  const parts = cleanIp.split(':');

  // Check if last part might be an IPv4 address (for IPv4-mapped IPv6)
  const lastPart = parts[parts.length - 1];
  const hasIpv4Suffix = lastPart && lastPart.includes('.');

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (part === '') {
      continue; // Empty parts are allowed for :: compression
    }

    // If this is the last part and contains dots, validate as IPv4
    if (i === parts.length - 1 && hasIpv4Suffix) {
      const ipv4Regex =
        /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      if (!ipv4Regex.test(part)) {
        return false;
      }
      continue;
    }

    // Each part should be 1-4 hex characters
    if (!/^[0-9a-fA-F]{1,4}$/.test(part)) {
      return false;
    }
  }

  return true;
}
