import {
  CreateBucketCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateSlug } from 'largs-utils';
import { extname } from 'path';
import { FileOperationError } from 'src/types/errors';
import {
  FolderType,
  generateHashBlur,
  VALID_FOLDERS,
} from 'src/utils/generateHashBlur';

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly environment: string;
  constructor(private readonly configService: ConfigService) {
    this.s3Client = new S3Client({
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get('AWS_SECRET_KEY'),
      },
      region: this.configService.get('AWS_REGION'),
    });
    this.bucketName = this.configService.get('AWS_S3_BUCKET');
    this.environment = this.configService.get('ENVIRONMENT');
  }

  private async ensureBucketExists() {
    try {
      await this.s3Client.send(
        new CreateBucketCommand({
          Bucket: this.bucketName,
        }),
      );
    } catch (error) {
      throw error;
    }
  }

  async getImageCount(collection: string): Promise<number> {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: `${this.environment}/${collection}/`,
      });

      const response = await this.s3Client.send(command);
      return response.Contents?.length || 0;
    } catch (error) {
      throw new FileOperationError(
        `Error getting image count for ${collection}: ${error.message}`,
      );
    }
  }

  async deleteFile(folder: FolderType, filename: string) {
    const key = `${this.environment}/${folder}/${filename}`;

    try {
      await this.s3Client.send(
        new DeleteObjectCommand({
          Bucket: this.bucketName,
          Key: key,
        }),
      );

      return {
        success: true,
        message: 'File deleted successfully',
      };
    } catch (error) {
      throw new FileOperationError('Failed to delete file');
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string,
    filename: string,
  ) {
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
      const s3FileName = `${uniqueSuffix}&w=${imageData.width}&h=${imageData.height}${ext}`;

      const key = `${this.configService.get('ENVIRONMENT')}/${folder}/${s3FileName}`;

      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucketName,
          Key: key,
          Body: imageData.processedBuffer,
          ContentType: 'image/jpeg',
          CacheControl: 'public, max-age=31536000',
        }),
      );

      return {
        image: `https://${this.bucketName}.s3.amazonaws.com/${key}`,
        image_blur_hash: imageData.blurDataURL,
      };
    } catch (error) {
      if (error.name === 'NoSuchBucket') {
        throw new BadRequestException('Failed to create S3 bucket');
      }
      throw new BadRequestException('Failed to process and upload image');
    }
  }
}
