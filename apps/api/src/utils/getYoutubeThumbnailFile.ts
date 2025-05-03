import axios from 'axios';
import { FileOperationError } from 'src/types/errors';

export const getYoutubeThumbnailFile = async (thumbnail: string) => {
  try {
    const response = await axios.get(thumbnail, {
      responseType: 'arraybuffer',
    });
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
  } catch (ex) {
    throw new FileOperationError(`Failed to download thumbnail: ${ex.message}`);
  }
};
