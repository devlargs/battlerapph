import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { RestAuthGuard } from 'src/guards/rest-auth.guard';
import { S3Service } from '../../modules/s3/s3.service';

@Controller('api/upload')
@UseGuards(RestAuthGuard)
export class FileUploadController {
  constructor(private s3Service: S3Service) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: (_, file, callback) => {
        if (!file.mimetype.match(/^image\/(jpg|jpeg|png|gif|webp)$/)) {
          return callback(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Headers('content-type') contentType: string,
    @Body('folder') folder: string,
    @Body('filename') filename: string,
  ) {
    if (!contentType || !contentType.includes('multipart/form-data')) {
      throw new BadRequestException('Content-Type must be multipart/form-data');
    }

    const uploadResult = await this.s3Service.uploadFile(
      file,
      folder,
      filename,
    );

    return {
      ...uploadResult,
      imageUrl: this.s3Service.buildPublicUrl(uploadResult.image),
    };
  }
}
