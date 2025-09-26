import { Module } from '@nestjs/common';
import { UserModule as GraphQLUserModule } from '../../modules/user/user.module';
import { UserController } from './user.controller';

@Module({
  imports: [GraphQLUserModule],
  controllers: [UserController],
})
export class HttpUserModule {}
