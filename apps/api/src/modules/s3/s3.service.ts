import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileOperationError } from 'src/types/errors';
import { FolderType } from 'src/utils/generateHashBlur';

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
}
