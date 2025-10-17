import { Injectable } from '@nestjs/common';

@Injectable()
export class IpService {
  /**
   * Extract client IP address with fallback logic similar to Express.js req.ip
   * This method handles proxy headers and provides consistent IP extraction
   * across the entire application.
   */
  extractClientIp(
    ipAddress: string | undefined,
    headers: Record<string, string | string[] | undefined>,
  ): string {
    // Priority order (similar to Express.js):
    // 1. Direct IP from NestJS @Ip() decorator
    // 2. x-forwarded-for header (first IP in comma-separated list)
    // 3. x-real-ip header
    // 4. x-client-ip header
    // 5. cf-connecting-ip header (Cloudflare)
    // 6. x-cluster-client-ip header
    // 7. Fallback to empty string

    // Only use direct IP if it's valid, otherwise check headers
    if (ipAddress && this.isValidIp(ipAddress)) {
      return ipAddress.trim();
    }

    // Check x-forwarded-for header (most common proxy header)
    const forwardedFor = this.getHeaderValue(headers, 'x-forwarded-for');
    if (forwardedFor) {
      // Check all IPs in the comma-separated list, return the first valid one
      const ips = forwardedFor.split(',').map((ip) => ip.trim());
      for (const ip of ips) {
        if (ip && this.isValidIp(ip)) {
          return ip;
        }
      }
    }

    // Check x-real-ip header (Nginx proxy)
    const realIp = this.getHeaderValue(headers, 'x-real-ip');
    if (realIp && this.isValidIp(realIp)) {
      return realIp;
    }

    // Check x-client-ip header
    const clientIp = this.getHeaderValue(headers, 'x-client-ip');
    if (clientIp && this.isValidIp(clientIp)) {
      return clientIp;
    }

    // Check cf-connecting-ip header (Cloudflare)
    const cfConnectingIp = this.getHeaderValue(headers, 'cf-connecting-ip');
    if (cfConnectingIp && this.isValidIp(cfConnectingIp)) {
      return cfConnectingIp;
    }

    // Check x-cluster-client-ip header
    const clusterClientIp = this.getHeaderValue(headers, 'x-cluster-client-ip');
    if (clusterClientIp && this.isValidIp(clusterClientIp)) {
      return clusterClientIp;
    }

    return '';
  }

  /**
   * Get header value safely, handling both string and string array types
   */
  private getHeaderValue(
    headers: Record<string, string | string[] | undefined>,
    headerName: string,
  ): string | null {
    const value = headers[headerName.toLowerCase()] || headers[headerName];

    if (typeof value === 'string') {
      return value;
    }

    if (Array.isArray(value) && value.length > 0) {
      return value[0];
    }

    return null;
  }

  /**
   * Basic IP address validation
   * Accepts both IPv4 and IPv6 addresses
   */
  private isValidIp(ip: string): boolean {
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
    // Use a more comprehensive approach for IPv6 validation
    if (this.isValidIPv6(cleanIp)) {
      return true;
    }

    // Check for IPv6 in brackets format
    if (cleanIp.startsWith('[') && cleanIp.endsWith(']')) {
      const innerIp = cleanIp.slice(1, -1);
      if (this.isValidIPv6(innerIp)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Enhanced IPv6 validation that properly handles compressed notation
   */
  private isValidIPv6(ip: string): boolean {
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
}
