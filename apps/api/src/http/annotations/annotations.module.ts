import { Module } from '@nestjs/common';
import { AuthModule } from '../../modules/auth/auth.module';
import { LineAnnotationModule } from '../../modules/line-annotation/line-annotation.module';
import { AnnotationsController } from './annotations.controller';

@Module({
  imports: [LineAnnotationModule, AuthModule],
  controllers: [AnnotationsController],
})
export class HttpAnnotationsModule {}
