import { Module } from '@nestjs/common';
import { CustomThrottlerGuard } from './custom-throttler.guard';

@Module({
  providers: [CustomThrottlerGuard],
  exports: [CustomThrottlerGuard],
})
export class ThrottlerGuardModule {}
