import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Custom ThrottlerGuard that handles both HTTP and GraphQL contexts
 * and buckets clients by req.ip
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
   * Track by req.ip only. With `trust proxy` set in main.ts, Express resolves
   * it from X-Forwarded-For using only the trusted hop, so client-supplied
   * headers can't be used to dodge the limit.
   */
  protected async getTracker(req: Record<string, any>): Promise<string> {
    return req.ip || 'unknown';
  }
}
