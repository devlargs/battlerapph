import { Module } from '@nestjs/common';
import { RecaptchaModule } from '../../modules/common/recaptcha/recaptcha.module';
import { UserModule as GraphQLUserModule } from '../../modules/user/user.module';
import { UserController } from './user.controller';

@Module({
  imports: [GraphQLUserModule, RecaptchaModule],
  controllers: [UserController],
})
export class HttpUserModule {}
