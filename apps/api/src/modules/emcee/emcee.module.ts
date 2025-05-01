import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FileUploadModule } from '../file-upload/file-upload.module';
import { Emcee, EmceeSchema } from './emcee.model';
import { EmceeResolver } from './emcee.resolver';
import { EmceeService } from './emcee.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Emcee.name, schema: EmceeSchema }]),
    FileUploadModule,
  ],
  providers: [EmceeService, EmceeResolver],
  exports: [EmceeService],
})
export class EmceeModule {}
