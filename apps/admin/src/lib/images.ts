import { generateSlug } from 'largs-utils';
import { IMAGES_BUCKET, supabase } from '@/lib/supabase';

/** Top-level folders of the `images` bucket, one per entity. */
export type ImageEntity =
  'battle' | 'emcee' | 'event' | 'league' | 'location' | 'reppin' | 'founder' | 'tournament';

/** What an uploaded picture adds to its row: `image` is the full public URL. */
export interface UploadedImage {
  image: string;
}

interface ImageSize {
  width: number;
  height: number;
}

const WEBP_QUALITY = 0.85;
const MAX_DIMENSION = 2000;
const COPY_QUALITY = 0.8;
const VENUE_CARD_SIZE = 640;
const CARD_SIZE = 480;
const FACE_SIZE = 160;

const EXTENSIONS: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

const loadBitmap = (blob: Blob) => createImageBitmap(blob);

const scaled = (width: number, height: number, max: number) => {
  const ratio = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
};

const canvasFor = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('This browser cannot process images (no 2D canvas).');
  }
  return { canvas, context };
};

interface CropArea extends ImageSize {
  x: number;
  y: number;
}

/** The centred square of a picture. */
export function centredSquare({ width, height }: ImageSize): CropArea {
  const side = Math.min(width, height);
  return {
    x: Math.floor((width - side) / 2),
    y: Math.floor((height - side) / 2),
    width: side,
    height: side,
  };
}

/** Draws part of a picture at a size as webp; null in browsers that cannot write webp. */
async function drawWebp(
  bitmap: ImageBitmap,
  area: CropArea,
  size: ImageSize,
  quality: number
): Promise<Blob | null> {
  const { canvas, context } = canvasFor(size.width, size.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, area.x, area.y, area.width, area.height, 0, 0, size.width, size.height);
  const webp = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', quality)
  );
  return webp?.type === 'image/webp' ? webp : null;
}

/** Re-encodes a picture as webp. Animated GIFs and browsers without webp keep the original. */
async function toWebp(blob: Blob, bitmap: ImageBitmap): Promise<{ body: Blob; size: ImageSize }> {
  const original = { body: blob, size: { width: bitmap.width, height: bitmap.height } };
  if (blob.type === 'image/gif') {
    return original;
  }
  const { width, height } = scaled(bitmap.width, bitmap.height, MAX_DIMENSION);
  const webp = await drawWebp(
    bitmap,
    { x: 0, y: 0, width: bitmap.width, height: bitmap.height },
    { width, height },
    WEBP_QUALITY
  );
  return webp ? { body: webp, size: { width, height } } : original;
}

/**
 * `<entity>/<slug>-<timestamp>--w=<width>--h=<height>.<ext>`, the key layout of the images
 * bucket. The website reads the size from the address to choose a link preview.
 */
export function imageObjectPath(
  entity: ImageEntity,
  name: string,
  size: ImageSize,
  extension: string
): string {
  const base = generateSlug(name || '') || entity;
  return `${entity}/${base}-${Date.now()}--w=${size.width}--h=${size.height}.${extension}`;
}

/** Uploads a picture to the images bucket as webp and returns its public URL. */
export async function uploadImage(
  file: Blob,
  entity: ImageEntity,
  name: string
): Promise<UploadedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files can be uploaded.');
  }

  const bitmap = await loadBitmap(file);
  let encoded: { body: Blob; size: ImageSize };
  try {
    encoded = await toWebp(file, bitmap);
  } finally {
    bitmap.close();
  }

  return storeImage(encoded.body, encoded.size, entity, name);
}

async function storeImage(
  body: Blob,
  size: ImageSize,
  entity: ImageEntity,
  name: string
): Promise<UploadedImage> {
  const extension = EXTENSIONS[body.type] ?? 'webp';
  const path = imageObjectPath(entity, name, size, extension);

  const { error } = await supabase.storage.from(IMAGES_BUCKET).upload(path, body, {
    contentType: body.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(IMAGES_BUCKET).getPublicUrl(path);
  return { image: data.publicUrl };
}

async function fetchImage(url: string): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(url, { mode: 'cors' });
  } catch {
    throw new Error(
      'Could not download that image (the site may block it). Save it and upload the file instead.'
    );
  }
  if (!response.ok) {
    throw new Error(`Could not download that image (HTTP ${response.status}).`);
  }
  const blob = await response.blob();
  if (!blob.type.startsWith('image/')) {
    throw new Error('That link does not point to an image.');
  }
  return blob;
}

/** Downloads a picture by URL in the browser and uploads it like a browsed file. */
export async function uploadImageFromUrl(
  url: string,
  entity: ImageEntity,
  name: string
): Promise<UploadedImage> {
  return uploadImage(await fetchImage(url), entity, name);
}

/** Small copies of a picture and the columns that hold their addresses. */
export type ImageCopies = { card_image: string | null; face_image?: string | null };

type CopyEntity = 'location' | 'emcee' | 'event';

const COPIES: Record<
  CopyEntity,
  { column: keyof ImageCopies; label: string; size: number; square?: boolean }[]
> = {
  location: [{ column: 'card_image', label: 'card', size: VENUE_CARD_SIZE }],
  event: [{ column: 'card_image', label: 'card', size: CARD_SIZE }],
  emcee: [
    { column: 'card_image', label: 'card', size: CARD_SIZE },
    { column: 'face_image', label: 'face', size: FACE_SIZE, square: true },
  ],
};

export const imageCopyColumns = (entity: CopyEntity) => COPIES[entity].map(({ column }) => column);

/**
 * Stores the small copies the website uses for an uploaded picture. A copy that cannot be made
 * is null, and the website then shows the picture itself.
 */
export async function uploadImageCopies(
  imageUrl: string | null,
  entity: CopyEntity,
  name: string
): Promise<ImageCopies> {
  const copies: ImageCopies = { card_image: null };
  for (const { column } of COPIES[entity]) {
    copies[column] = null;
  }
  if (!imageUrl) {
    return copies;
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await loadBitmap(await fetchImage(imageUrl));
  } catch {
    return copies;
  }
  try {
    for (const { column, label, size, square } of COPIES[entity]) {
      const area = square
        ? centredSquare(bitmap)
        : { x: 0, y: 0, width: bitmap.width, height: bitmap.height };
      const target = scaled(area.width, area.height, size);
      try {
        const webp = await drawWebp(bitmap, area, target, COPY_QUALITY);
        copies[column] = webp
          ? (await storeImage(webp, target, entity, `${name} ${label}`)).image
          : null;
      } catch {
        copies[column] = null;
      }
    }
  } finally {
    bitmap.close();
  }
  return copies;
}

/** The object key when the URL points into our images bucket, else null (legacy CDN URLs). */
export function storedImagePath(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }
  const marker = `/storage/v1/object/public/${IMAGES_BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length).split('?')[0]);
}

/** Best-effort removal of a replaced picture; legacy URLs and failures are ignored. */
export async function removeStoredImage(url: string | null | undefined): Promise<void> {
  const path = storedImagePath(url);
  if (!path) {
    return;
  }
  await supabase.storage
    .from(IMAGES_BUCKET)
    .remove([path])
    .catch(() => undefined);
}

/**
 * Works out the `image` / `image_source` columns of a save.
 *
 * - `uploaded` (a browsed or pasted file, already in the bucket) wins.
 * - An unchanged source keeps whatever image the row has.
 * - A cleared source clears the image.
 * - A new link is downloaded in the browser and uploaded.
 *
 * Returns undefined when nothing about the image changes.
 */
export async function resolveImageColumns(options: {
  imageSource: string | null | undefined;
  previousImageSource?: string | null;
  uploaded: UploadedImage | null;
  entity: ImageEntity;
  name: string;
}): Promise<{ image: string | null; image_source: string | null } | undefined> {
  const source = options.imageSource?.trim() || null;
  const previous = options.previousImageSource?.trim() || null;

  if (options.uploaded) {
    return {
      image: options.uploaded.image,
      image_source: source ?? options.uploaded.image,
    };
  }
  if (source === previous) {
    return undefined;
  }
  if (!source) {
    return { image: null, image_source: null };
  }
  const uploaded = await uploadImageFromUrl(source, options.entity, options.name);
  return { image: uploaded.image, image_source: source };
}
