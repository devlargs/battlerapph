import { Injectable } from '@nestjs/common';
import { extractClientIp as extractClientIpUtil } from 'src/utils/extractClientIp';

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
    return extractClientIpUtil({
      ip: ipAddress,
      headers,
    });
  }
}
