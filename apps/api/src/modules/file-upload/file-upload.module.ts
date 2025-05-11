import { Module } from '@nestjs/common';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';

@Module({
  controllers: [FileUploadController],
  providers: [FileUploadService, FileUploadController],
  exports: [FileUploadService, FileUploadController],
})
export class FileUploadModule {}
