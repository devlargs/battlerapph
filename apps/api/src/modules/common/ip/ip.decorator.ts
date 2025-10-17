import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { isValidIp } from '../ip-validation.util';

/**
 * Custom decorator that extracts the client IP address consistently
 * across the entire application, similar to Express.js req.ip
 *
 * Usage:
 * @Get()
 * async someEndpoint(@ClientIp() clientIp: string) {
 *   // clientIp will contain the extracted IP address
 * }
 */
export const ClientIp = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();

    // Get IP from NestJS @Ip() decorator equivalent
    const ipAddress = request.ip || request.connection?.remoteAddress;

    // Get headers
    const headers = request.headers || {};

    // Priority order (similar to Express.js):
    // 1. Direct IP from request
    // 2. x-forwarded-for header (first IP in comma-separated list)
    // 3. x-real-ip header
    // 4. x-client-ip header
    // 5. cf-connecting-ip header (Cloudflare)
    // 6. x-cluster-client-ip header
    // 7. Fallback to empty string

    if (ipAddress && isValidIp(ipAddress)) {
      return ipAddress;
    }

    // Check x-forwarded-for header (most common proxy header)
    const forwardedFor = getHeaderValue(headers, 'x-forwarded-for');
    if (forwardedFor) {
      const firstIp = forwardedFor.split(',')[0]?.trim();
      if (firstIp && isValidIp(firstIp)) {
        return firstIp;
      }
    }

    // Check x-real-ip header (Nginx proxy)
    const realIp = getHeaderValue(headers, 'x-real-ip');
    if (realIp && isValidIp(realIp)) {
      return realIp;
    }

    // Check x-client-ip header
    const clientIp = getHeaderValue(headers, 'x-client-ip');
    if (clientIp && isValidIp(clientIp)) {
      return clientIp;
    }

    // Check cf-connecting-ip header (Cloudflare)
    const cfConnectingIp = getHeaderValue(headers, 'cf-connecting-ip');
    if (cfConnectingIp && isValidIp(cfConnectingIp)) {
      return cfConnectingIp;
    }

    // Check x-cluster-client-ip header
    const clusterClientIp = getHeaderValue(headers, 'x-cluster-client-ip');
    if (clusterClientIp && isValidIp(clusterClientIp)) {
      return clusterClientIp;
    }

    return '';
  },
);

/**
 * Get header value safely, handling both string and string array types
 */
function getHeaderValue(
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
