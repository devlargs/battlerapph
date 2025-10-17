import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Module } from '../s3/s3.module';
import { Founder, FounderSchema } from './founder.model';
import { FounderResolver } from './founder.resolver';
import { FounderService } from './founder.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Founder.name, schema: FounderSchema }]),
    S3Module,
  ],
  providers: [FounderResolver, FounderService],
  exports: [FounderService],
})
export class FounderModule {}
