/* eslint-disable prettier/prettier */
/* eslint linebreak-style: 0 */
import { decode, encode } from 'blurhash';
import sharp from 'sharp';

export type FolderType =
  | 'emcee'
  | 'location'
  | 'event'
  | 'user'
  | 'battle'
  | 'league'
  | 'reppin'
  | 'founder'
  | 'test';

export const VALID_FOLDERS: FolderType[] = [
  'emcee',
  'location',
  'event',
  'user',
  'battle',
  'league',
  'reppin',
  'founder',
  'test',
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
  reppin: { maxWidth: 800, maxHeight: 800 },
  founder: { maxWidth: 800, maxHeight: 800 },
  test: { maxWidth: 1920, maxHeight: 1080 },
};

type SharpLike = {
  metadata(): Promise<{ width?: number; height?: number }>;
  resize(width: number, height: number, options?: { fit?: 'fill' | string }): SharpLike;
  ensureAlpha(): SharpLike;
  raw(): SharpLike;
  jpeg(options: { quality: number }): SharpLike;
  toBuffer(...args: unknown[]): Promise<Buffer | { data: Uint8Array }>;
};

export const generateHashBlur = async (
  buffer: Buffer,
  folder: FolderType,
): Promise<{
  width: number;
  height: number;
  blurhash: string;
  blurDataURL: string;
  processedBuffer: Buffer;
}> => {
  const constraints = SIZE_CONSTRAINTS[folder];

  const image = sharp(buffer) as unknown as SharpLike;
  const metadata = await image.metadata();
  const originalWidth: number = metadata.width ?? 0;
  const originalHeight: number = metadata.height ?? 0;

  let targetWidth: number = originalWidth;
  let targetHeight: number = originalHeight;

  if (
    originalWidth > constraints.maxWidth ||
    originalHeight > constraints.maxHeight
  ) {
    const ratio = Math.min(
      constraints.maxWidth / originalWidth,
      constraints.maxHeight / originalHeight,
    );
    targetWidth = Math.floor(originalWidth * ratio);
    targetHeight = Math.floor(originalHeight * ratio);
  }

  const rawResult = (await (sharp(buffer) as unknown as SharpLike)
    .resize(targetWidth, targetHeight, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })) as { data: Uint8Array };

  const pixelData = new Uint8ClampedArray(rawResult.data);
  const blurhash = encode(pixelData, targetWidth, targetHeight, 3, 3);

  const decodedPixels = decode(blurhash, targetWidth, targetHeight);
  const blurBuffer = await (sharp(Buffer.from(decodedPixels), {
    raw: { width: targetWidth, height: targetHeight, channels: 4 },
  }) as unknown as SharpLike)
    .jpeg({ quality: 50 })
    .toBuffer();
  const blurDataURL = `data:image/jpeg;base64,${(blurBuffer as Buffer).toString('base64')}`;

  const processedBuffer = (await (sharp(buffer) as unknown as SharpLike)
    .resize(targetWidth, targetHeight, { fit: 'fill' })
    .jpeg({ quality: 80 })
    .toBuffer()) as Buffer;

  return {
    width: originalWidth,
    height: originalHeight,
    blurhash,
    blurDataURL,
    processedBuffer,
  };
};
