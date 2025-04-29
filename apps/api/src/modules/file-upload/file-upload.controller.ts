import {
  BadRequestException,
  Controller,
  Headers,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { RestAuthGuard } from '../auth/rest-auth.guard';

@Controller('upload')
@UseGuards(RestAuthGuard)
export class FileUploadController {
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `${uniqueSuffix}${ext}`;
          callback(null, filename);
        },
      }),
      fileFilter: (req, file, callback) => {
        // Add file type validation here if needed
        callback(null, true);
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Headers('content-type') contentType: string,
  ) {
    // Check for content-type header
    if (!contentType || !contentType.includes('multipart/form-data')) {
      throw new BadRequestException('Content-Type must be multipart/form-data');
    }

    return {
      filename: file.filename,
      path: file.path,
      mimetype: file.mimetype,
    };
  }
}
