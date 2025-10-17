import { Injectable } from '@nestjs/common';
import { isValidIp } from '../ip-validation.util';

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
    if (ipAddress && isValidIp(ipAddress)) {
      return ipAddress.trim();
    }

    // Check x-forwarded-for header (most common proxy header)
    const forwardedFor = this.getHeaderValue(headers, 'x-forwarded-for');
    if (forwardedFor) {
      // Check all IPs in the comma-separated list, return the first valid one
      const ips = forwardedFor.split(',').map((ip) => ip.trim());
      for (const ip of ips) {
        if (ip && isValidIp(ip)) {
          return ip;
        }
      }
    }

    // Check x-real-ip header (Nginx proxy)
    const realIp = this.getHeaderValue(headers, 'x-real-ip');
    if (realIp && isValidIp(realIp)) {
      return realIp;
    }

    // Check x-client-ip header
    const clientIp = this.getHeaderValue(headers, 'x-client-ip');
    if (clientIp && isValidIp(clientIp)) {
      return clientIp;
    }

    // Check cf-connecting-ip header (Cloudflare)
    const cfConnectingIp = this.getHeaderValue(headers, 'cf-connecting-ip');
    if (cfConnectingIp && isValidIp(cfConnectingIp)) {
      return cfConnectingIp;
    }

    // Check x-cluster-client-ip header
    const clusterClientIp = this.getHeaderValue(headers, 'x-cluster-client-ip');
    if (clusterClientIp && isValidIp(clusterClientIp)) {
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
}
