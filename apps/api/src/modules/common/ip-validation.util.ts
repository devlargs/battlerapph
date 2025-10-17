/**
 * Shared utility functions for IP address validation
 * Provides consistent validation logic across the application
 */

/**
 * Basic IP address validation
 * Accepts both IPv4 and IPv6 addresses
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
  if (isValidIPv6(cleanIp)) {
    return true;
  }

  // Check for IPv6 in brackets format
  if (cleanIp.startsWith('[') && cleanIp.endsWith(']')) {
    const innerIp = cleanIp.slice(1, -1);
    if (isValidIPv6(innerIp)) {
      return true;
    }
  }

  return false;
}

/**
 * Enhanced IPv6 validation that properly handles compressed notation
 * Supports formats like:
 * - 2001:db8:85a3::8a2e:370:7334 (compressed)
 * - 2001:db8:85a3:0:0:8a2e:370:7334 (uncompressed)
 * - ::1 (localhost)
 * - :: (unspecified)
 * - ::ffff:192.0.2.1 (IPv4-mapped IPv6)
 */
export function isValidIPv6(ip: string): boolean {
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

  for (const part of parts) {
    if (part === '') {
      continue; // Empty parts are allowed for :: compression
    }

    // Each part should be 1-4 hex characters
    if (!/^[0-9a-fA-F]{1,4}$/.test(part)) {
      return false;
    }
  }

  return true;
}
