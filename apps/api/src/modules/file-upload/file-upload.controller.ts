import {
  CreateBucketCommand,
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Headers,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';

import { generateSlug } from 'largs-utils';
import { extname } from 'path';
import {
  FolderType,
  generateHashBlur,
  VALID_FOLDERS,
} from 'src/utils/generateHashBlur';
import { RestAuthGuard } from '../auth/rest-auth.guard';

@Controller('upload')
@UseGuards(RestAuthGuard)
export class FileUploadController {
  private s3Client: S3Client;
  private bucket: string;

  constructor(private configService: ConfigService) {
    this.s3Client = new S3Client({
      region: 'us-east-1',
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get('AWS_SECRET_KEY'),
      },
    });
    this.bucket = this.configService.get('AWS_S3_BUCKET');
  }

  private async ensureBucketExists() {
    try {
      await this.s3Client.send(
        new CreateBucketCommand({
          Bucket: this.bucket,
        }),
      );
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: (req, file, callback) => {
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

    if (!folder || !VALID_FOLDERS.includes(folder as FolderType)) {
      throw new BadRequestException(
        `Folder must be one of: ${VALID_FOLDERS.join(', ')}`,
      );
    }

    try {
      await this.ensureBucketExists();
      const imageData = await generateHashBlur(
        file.buffer,
        folder as FolderType,
      );

      const uniqueSuffix =
        generateSlug(filename) + '-' + Math.round(Math.random() * 1e4);
      const ext = extname(file.originalname);
      const s3FileName = `${uniqueSuffix}--w=${imageData.width}--h=${imageData.height}${ext}`;

      const key = `${this.configService.get('ENVIRONMENT')}/${folder}/${s3FileName}`;

      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: imageData.processedBuffer,
          ContentType: 'image/jpeg',
          CacheControl: 'public, max-age=31536000',
        }),
      );

      return {
        image: `https://${this.bucket}.s3.amazonaws.com/${key}`,
        image_blur_hash: imageData.blurDataURL,
      };
    } catch (error) {
      if (error.name === 'NoSuchBucket') {
        throw new BadRequestException('Failed to create S3 bucket');
      }
      throw new BadRequestException('Failed to process and upload image');
    }
  }

  @Delete(':folder/:filename')
  async deleteFile(
    @Param('folder') folder: FolderType,
    @Param('filename') filename: string,
  ) {
    if (!folder || !VALID_FOLDERS.includes(folder as FolderType)) {
      throw new BadRequestException(
        `Folder must be one of: ${VALID_FOLDERS.join(', ')}`,
      );
    }

    try {
      const key = `${this.configService.get('ENVIRONMENT')}/${folder}/${filename}`;

      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucket,
          Key: key,
        }),
      );

      return {
        success: true,
        message: 'File deleted successfully',
      };
    } catch (error) {
      throw new BadRequestException('Failed to delete file');
    }
  }
}
