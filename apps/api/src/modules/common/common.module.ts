import { Module } from '@nestjs/common';
import { RecaptchaModule } from './recaptcha/recaptcha.module';
import { RoleModule } from './role/role.module';

@Module({
  imports: [RoleModule, RecaptchaModule],
  exports: [RoleModule, RecaptchaModule],
})
export class CommonModule {}
