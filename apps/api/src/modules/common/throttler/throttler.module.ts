import { Module } from '@nestjs/common';
import { CustomThrottlerGuard } from 'src/guards/custom-throttler.guard';

@Module({
  providers: [CustomThrottlerGuard],
  exports: [CustomThrottlerGuard],
})
export class ThrottlerGuardModule {}
