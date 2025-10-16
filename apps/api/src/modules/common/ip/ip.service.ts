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

    if (ipAddress && this.isValidIp(ipAddress)) {
      return ipAddress;
    }

    // Check x-forwarded-for header (most common proxy header)
    const forwardedFor = this.getHeaderValue(headers, 'x-forwarded-for');
    if (forwardedFor) {
      const firstIp = forwardedFor.split(',')[0]?.trim();
      if (firstIp && this.isValidIp(firstIp)) {
        return firstIp;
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

    // Basic IPv6 validation
    const ipv6Regex = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$/;
    if (ipv6Regex.test(cleanIp)) {
      return true;
    }

    // Check for IPv6 in brackets format
    const ipv6BracketsRegex = /^\[(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\]$/;
    if (ipv6BracketsRegex.test(cleanIp)) {
      return true;
    }

    return false;
  }
}
