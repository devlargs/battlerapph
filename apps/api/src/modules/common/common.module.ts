import { Module } from '@nestjs/common';
import { IpModule } from './ip/ip.module';
import { RecaptchaModule } from './recaptcha/recaptcha.module';
import { RoleModule } from './role/role.module';
import { ThrottlerGuardModule } from './throttler/throttler.module';

@Module({
  imports: [RoleModule, RecaptchaModule, IpModule, ThrottlerGuardModule],
  exports: [RoleModule, RecaptchaModule, IpModule, ThrottlerGuardModule],
})
export class CommonModule {}
