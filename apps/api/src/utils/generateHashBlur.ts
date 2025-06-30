import { decode, encode } from 'blurhash';
import { createCanvas, loadImage } from 'canvas';

export type FolderType =
  | 'emcee'
  | 'location'
  | 'event'
  | 'user'
  | 'battle'
  | 'league'
  | 'reppin'
  | 'test';

export const VALID_FOLDERS: FolderType[] = [
  'emcee',
  'location',
  'event',
  'user',
  'battle',
  'league',
  'reppin',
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
  test: { maxWidth: 1920, maxHeight: 1080 },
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
