import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BattleModule } from '../battle/battle.module';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { S3Module } from '../s3/s3.module';
import { Emcee, EmceeSchema } from './emcee.model';
import { EmceeResolver } from './emcee.resolver';
import { EmceeService } from './emcee.service';
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Emcee.name, schema: EmceeSchema }]),
    FileUploadModule,
    BattleModule,
    S3Module,
  ],
  providers: [EmceeService, EmceeResolver],
  exports: [EmceeService],
})
export class EmceeModule {}
