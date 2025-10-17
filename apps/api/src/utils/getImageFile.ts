import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { FileOperationError } from 'src/types/errors';

export const getImageFile = async (
  httpService: HttpService,
  source: string,
) => {
  try {
    const response = await firstValueFrom(
      httpService.get(source, {
        responseType: 'arraybuffer',
      }),
    );
    const imageBuffer = Buffer.from(response.data, 'binary');

    const file: Express.Multer.File = {
      fieldname: 'file',
      originalname: `letsdothis.jpg`,
      encoding: '7bit',
      mimetype: 'image/jpeg',
      buffer: imageBuffer,
      size: imageBuffer.length,
      destination: '',
      filename: `letsdothis.jpg`,
      path: '',
      stream: null,
    };

    return file;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new FileOperationError(`Failed to download image: ${errorMessage}`);
  }
};
