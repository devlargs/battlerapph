import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';
import { isValidIp } from '../ip-validation.util';

/**
 * Custom ThrottlerGuard that handles both HTTP and GraphQL contexts
 * Uses the same IP extraction logic as the ClientIp decorator
 */
@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  /**
   * Override getRequestResponse to handle both HTTP and GraphQL contexts
   */
  protected getRequestResponse(context: ExecutionContext): {
    req: Record<string, any>;
    res: Record<string, any>;
  } {
    const contextType = context.getType<'http' | 'graphql'>();

    if (contextType === 'graphql') {
      const gqlContext = GqlExecutionContext.create(context);
      const request = gqlContext.getContext().req;
      return { req: request, res: request.res };
    }

    // HTTP context
    const http = context.switchToHttp();
    return { req: http.getRequest(), res: http.getResponse() };
  }

  /**
   * Override getTracker to use custom IP extraction logic
   */
  protected async getTracker(req: Record<string, any>): Promise<string> {
    return this.extractClientIp(req);
  }

  /**
   * Extract client IP address with fallback logic similar to Express.js req.ip
   * This replicates the logic from IpService and ClientIp decorator
   */
  private extractClientIp(request: Record<string, any>): string {
    // Get IP from request
    const ipAddress = request.ip || request.connection?.remoteAddress;
    const headers = request.headers || {};

    // Priority order:
    // 1. Direct IP from request
    // 2. x-forwarded-for header (first IP in comma-separated list)
    // 3. x-real-ip header
    // 4. x-client-ip header
    // 5. cf-connecting-ip header (Cloudflare)
    // 6. x-cluster-client-ip header
    // 7. Fallback to 'unknown'

    if (ipAddress && isValidIp(ipAddress)) {
      return ipAddress;
    }

    // Check x-forwarded-for header (most common proxy header)
    const forwardedFor = this.getHeaderValue(headers, 'x-forwarded-for');
    if (forwardedFor) {
      const firstIp = forwardedFor.split(',')[0]?.trim();
      if (firstIp && isValidIp(firstIp)) {
        return firstIp;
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

    // Fallback to 'unknown' instead of empty string for better tracking
    return 'unknown';
  }

  /**
   * Get header value safely, handling both string and string array types
   */
  private getHeaderValue(
    headers: Record<string, string | string[] | undefined>,
    headerName: string,
  ): string | null {
    const value = headers[headerName];

    if (!value) {
      return null;
    }

    if (Array.isArray(value)) {
      return value[0] || null;
    }

    return value;
  }
}
