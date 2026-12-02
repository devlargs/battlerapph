import {
  CreateBucketCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'fs';
import { generateSlug } from 'largs-utils';
import { extname, join } from 'path';
import { FileOperationError } from 'src/types/errors';
import { buildImageUrl } from 'src/utils/buildImageUrl';
import { UploadResult } from 'src/types/upload.type';
import {
  FolderType,
  generateHashBlur,
  VALID_FOLDERS,
} from 'src/utils/generateHashBlur';
import { getImageFile } from 'src/utils/getImageFile';

interface ProcessUpdateFileInput {
  imageSource?: string;
  [key: string]: any;
}

@Injectable()
export class S3Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly environment: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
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

  async ensureBucketExists() {
    try {
      await this.s3Client.send(
        new CreateBucketCommand({
          Bucket: this.bucketName,
        }),
      );
    } catch (error) {
      const bucketAlreadyExists =
        error.name === 'BucketAlreadyOwnedByYou' ||
        error.name === 'BucketAlreadyExists';

      if (!bucketAlreadyExists) {
        throw error;
      }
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

  async deleteFile(folder: FolderType, imageUrl: string | null) {
    if (!imageUrl) {
      return;
    }

    const filename = imageUrl.split('/').pop();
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

  buildPublicUrl(key: string | null | undefined) {
    return buildImageUrl(key, this.configService);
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
      const s3FileName = `${uniqueSuffix}--w=${imageData.width}--h=${imageData.height}${ext}`;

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
        image: key, // Return only the key, not the full URL
        imageBlurHash: imageData.blurDataURL,
      };
    } catch (error) {
      if (error.name === 'NoSuchBucket') {
        throw new BadRequestException('Failed to create S3 bucket');
      }
      throw new BadRequestException(error.message);
    }
  }

  async uploadFileFromUrl(
    url: string,
    folder: string,
    filename: string,
    useDefault: boolean = false,
  ) {
    try {
      const file = await getImageFile(this.httpService, url);
      const uploadResult = await this.uploadFile(file, folder, filename);
      return uploadResult;
    } catch (error) {
      if (useDefault) {
        // Use local default image if upload fails
        try {
          const defaultImagePath = join(
            process.cwd(),
            'src',
            'assets',
            'default.webp',
          );
          const defaultImageBuffer = readFileSync(defaultImagePath);

          const defaultFile: Express.Multer.File = {
            fieldname: 'file',
            originalname: 'default.webp',
            encoding: '7bit',
            mimetype: 'image/webp',
            buffer: defaultImageBuffer,
            size: defaultImageBuffer.length,
            destination: '',
            filename: 'default.webp',
            path: '',
            stream: null,
          };

          const uploadResult = await this.uploadFile(
            defaultFile,
            folder,
            filename,
          );
          return uploadResult;
        } catch (defaultError) {
          // If even the default fails, throw the original error
          throw new FileOperationError(error.message);
        }
      } else {
        // TODO - examine this one, sometimes, its not working on postman, but working on the frontend
        throw new FileOperationError(error.message);
      }
    }
  }

  async transformUpdateInput<T extends ProcessUpdateFileInput>(
    input: T,
    s3ImageSource: string | null,
    folder: FolderType,
    filename: string,
    currentImageSource: string | null,
  ) {
    let uploadResult: UploadResult | null;
    // Only process image changes if imageSource is explicitly provided in the input
    if (input.imageSource !== undefined) {
      if (input.imageSource !== currentImageSource) {
        if (s3ImageSource) {
          const imageUrl = s3ImageSource;
          const currentFileName = imageUrl.split('/').pop();

          if (currentFileName) {
            try {
              await this.deleteFile(folder, currentFileName);
            } catch (error) {
              throw new FileOperationError(
                `Failed to delete old image from S3: ${error.message}`,
              );
            }
          }
        }

        // An already uploaded image is passed through as is, no need to
        // re-upload it from its own URL
        if (input.imageSource && input.imageSource !== '' && !input.image) {
          uploadResult = await this.uploadFileFromUrl(
            input.imageSource,
            folder,
            filename,
          );
        }
      }
    }

    const updatedData = {
      ...input,
      ...(uploadResult ? uploadResult : {}),
      ...((input.imageSource === null || input.imageSource === '') && {
        imageBlurHash: null,
        image: null,
      }),
    };

    return updatedData;
  }
}
