import { Module } from '@nestjs/common';
import { IpModule } from './ip/ip.module';
import { RecaptchaModule } from './recaptcha/recaptcha.module';
import { RoleModule } from './role/role.module';

@Module({
  imports: [RoleModule, RecaptchaModule, IpModule],
  exports: [RoleModule, RecaptchaModule, IpModule],
})
export class CommonModule {}
