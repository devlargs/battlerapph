import { encode } from 'blurhash';
import { generateSlug } from 'largs-utils';
import { IMAGES_BUCKET, supabase } from '@/lib/supabase';

/** Top-level folders of the `images` bucket, one per entity. */
export type ImageEntity =
  'battle' | 'emcee' | 'event' | 'league' | 'location' | 'reppin' | 'founder' | 'creator';

/** What an uploaded picture adds to its row: `image` is the full public URL. */
export interface UploadedImage {
  image: string;
  imageBlurHash: string | null;
}

const WEBP_QUALITY = 0.85;
const MAX_DIMENSION = 2000;
const BLUR_SIZE = 32;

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

/** Re-encodes a picture as webp. Animated GIFs and browsers without webp keep the original. */
async function toWebp(blob: Blob, bitmap: ImageBitmap): Promise<Blob> {
  if (blob.type === 'image/gif') {
    return blob;
  }
  const { width, height } = scaled(bitmap.width, bitmap.height, MAX_DIMENSION);
  const { canvas, context } = canvasFor(width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  const webp = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY)
  );
  return webp && webp.type === 'image/webp' ? webp : blob;
}

function blurHashOf(bitmap: ImageBitmap): string | null {
  try {
    const { width, height } = scaled(bitmap.width, bitmap.height, BLUR_SIZE);
    const { context } = canvasFor(width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height).data;
    return encode(pixels, width, height, 4, 3);
  } catch {
    return null;
  }
}

/** `<entity>/<slug>-<timestamp>.<ext>`, the key layout of the images bucket. */
export function imageObjectPath(entity: ImageEntity, name: string, extension: string): string {
  const base = generateSlug(name || '') || entity;
  return `${entity}/${base}-${Date.now()}.${extension}`;
}

/** Uploads a picture to the images bucket as webp and returns its public URL and blurhash. */
export async function uploadImage(
  file: Blob,
  entity: ImageEntity,
  name: string
): Promise<UploadedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files can be uploaded.');
  }

  const bitmap = await loadBitmap(file);
  let body: Blob;
  let imageBlurHash: string | null;
  try {
    body = await toWebp(file, bitmap);
    imageBlurHash = blurHashOf(bitmap);
  } finally {
    bitmap.close();
  }

  const extension = EXTENSIONS[body.type] ?? 'webp';
  const path = imageObjectPath(entity, name, extension);

  const { error } = await supabase.storage.from(IMAGES_BUCKET).upload(path, body, {
    contentType: body.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(IMAGES_BUCKET).getPublicUrl(path);
  return { image: data.publicUrl, imageBlurHash };
}

async function fetchImage(url: string): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(url, { mode: 'cors' });
  } catch {
    throw new Error(
      'Could not download that image (the site may block it). Save it and use "Browse File" instead.'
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

/** The blurhash of a picture already online (e.g. a thumbnail the edge function stored). */
export async function blurHashFromUrl(url: string): Promise<string | null> {
  try {
    const bitmap = await loadBitmap(await fetchImage(url));
    try {
      return blurHashOf(bitmap);
    } finally {
      bitmap.close();
    }
  } catch {
    return null;
  }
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
 * Works out the `image` / `image_blur_hash` / `image_source` columns of a save.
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
}): Promise<
  { image: string | null; image_blur_hash: string | null; image_source: string | null } | undefined
> {
  const source = options.imageSource?.trim() || null;
  const previous = options.previousImageSource?.trim() || null;

  if (options.uploaded) {
    return {
      image: options.uploaded.image,
      image_blur_hash: options.uploaded.imageBlurHash,
      image_source: source ?? options.uploaded.image,
    };
  }
  if (source === previous) {
    return undefined;
  }
  if (!source) {
    return { image: null, image_blur_hash: null, image_source: null };
  }
  const uploaded = await uploadImageFromUrl(source, options.entity, options.name);
  return { image: uploaded.image, image_blur_hash: uploaded.imageBlurHash, image_source: source };
}
