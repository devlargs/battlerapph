import { Module } from '@nestjs/common';
import { AuthModule as GraphQLAuthModule } from '../../modules/auth/auth.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [GraphQLAuthModule],
  controllers: [AuthController],
})
export class HttpAuthModule {}
