import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { extractClientIp } from './extract-client-ip.util';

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
    return extractClientIp(request);
  },
);
