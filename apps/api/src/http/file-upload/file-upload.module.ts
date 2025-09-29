import { Module } from '@nestjs/common';
import { S3Module } from '../../modules/s3/s3.module';
import { FileUploadController } from './file-upload.controller';

@Module({
  controllers: [FileUploadController],
  providers: [FileUploadController],
  exports: [FileUploadController],
  imports: [S3Module],
})
export class FileUploadModule {}
