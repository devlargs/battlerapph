import { isValidIp } from 'src/validators/isValidIp.validator';
import { getHeaderValue } from './getHeaderValue';

/**
 * Interface for request-like objects that contain IP information
 */
export interface RequestWithIp {
  ip?: string;
  connection?: {
    remoteAddress?: string;
  };
  headers?: Record<string, string | string[] | undefined>;
}

/**
 * Extracts the client IP address from a request object
 *
 * Priority order (similar to Express.js):
 * 1. Direct IP from request
 * 2. x-forwarded-for header (first IP in comma-separated list)
 * 3. x-real-ip header
 * 4. x-client-ip header
 * 5. cf-connecting-ip header (Cloudflare)
 * 6. x-cluster-client-ip header
 * 7. Fallback to empty string
 *
 * @param request - The request object containing IP information
 * @returns The extracted IP address or empty string if none found
 *
 * @example
 * extractClientIp(request) // '192.168.1.1'
 */
export function extractClientIp(request: RequestWithIp): string {
  // Get IP from request directly
  const ipAddress = request.ip || request.connection?.remoteAddress;

  // Get headers
  const headers = request.headers || {};

  if (ipAddress) {
    const trimmedIp = ipAddress.trim();
    if (trimmedIp && isValidIp(trimmedIp)) {
      return trimmedIp;
    }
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
}
