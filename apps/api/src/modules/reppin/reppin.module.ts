import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Module } from '../s3/s3.module';
import { Reppin, ReppinSchema } from './reppin.model';
import { ReppinResolver } from './reppin.resolver';
import { ReppinService } from './reppin.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Reppin.name, schema: ReppinSchema }]),
    S3Module,
  ],
  providers: [ReppinService, ReppinResolver],
  exports: [ReppinService],
})
export class ReppinModule {}
