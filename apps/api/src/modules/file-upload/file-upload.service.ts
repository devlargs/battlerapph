import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileOperationError } from 'src/types/errors';
import { FolderType } from 'src/utils/generateHashBlur';

@Injectable()
export class FileUploadService {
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

  async deleteFile(folder: FolderType, filename: string) {
    const key = `${this.configService.get('ENVIRONMENT')}/${folder}/${filename}`;

    try {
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
      throw new FileOperationError('Failed to delete file');
    }
  }
}
