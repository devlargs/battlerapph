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
import { decode, encode } from 'blurhash';
import { createCanvas, loadImage } from 'canvas';
import { extname } from 'path';
import { RestAuthGuard } from '../auth/rest-auth.guard';

type FolderType = 'emcee' | 'location' | 'event' | 'user' | 'battle' | 'league';

const VALID_FOLDERS: FolderType[] = [
  'emcee',
  'location',
  'event',
  'user',
  'battle',
  'league',
];

const SIZE_CONSTRAINTS: Record<
  FolderType,
  { maxWidth: number; maxHeight: number }
> = {
  emcee: { maxWidth: 800, maxHeight: 800 },
  user: { maxWidth: 800, maxHeight: 800 },
  location: { maxWidth: 1920, maxHeight: 1080 },
  event: { maxWidth: 1920, maxHeight: 1080 },
  battle: { maxWidth: 1920, maxHeight: 1080 },
  league: { maxWidth: 1920, maxHeight: 1080 },
};

const processImage = async (
  buffer: Buffer,
  folder: FolderType,
): Promise<{
  width: number;
  height: number;
  blurhash: string;
  blurDataURL: string;
  processedBuffer: Buffer;
}> => {
  const image = await loadImage(buffer);
  const constraints = SIZE_CONSTRAINTS[folder];

  let width = image.width;
  let height = image.height;

  if (width > constraints.maxWidth || height > constraints.maxHeight) {
    const ratio = Math.min(
      constraints.maxWidth / width,
      constraints.maxHeight / height,
    );
    width = Math.floor(width * ratio);
    height = Math.floor(height * ratio);
  }

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(image, 0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const blurhash = encode(imageData.data, width, height, 3, 3);

  const pixels = decode(blurhash, width, height);
  const blurCanvas = createCanvas(width, height);
  const blurCtx = blurCanvas.getContext('2d');
  const blurImageData = blurCtx.createImageData(width, height);
  blurImageData.data.set(pixels);
  blurCtx.putImageData(blurImageData, 0, 0);

  const blurDataURL = blurCanvas.toDataURL('image/jpeg', 0.5);

  const processedBuffer = canvas.toBuffer('image/jpeg', { quality: 0.8 });

  return {
    width: image.width,
    height: image.height,
    blurhash,
    blurDataURL,
    processedBuffer,
  };
};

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
      const imageData = await processImage(file.buffer, folder as FolderType);

      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = extname(file.originalname);
      const filename = `${uniqueSuffix}&w=${imageData.width}&h=${imageData.height}${ext}`;

      const key = `${this.configService.get('ENVIRONMENT')}/${folder}/${filename}`;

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
    @Param('folder') folder: string,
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
