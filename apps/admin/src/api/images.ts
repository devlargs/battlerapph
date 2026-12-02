import { resolveImageColumns, type ImageEntity, type UploadedImage } from '@/lib/images';

/** How a form hands its picture to a save: the source field plus any finished upload. */
export interface ImageChange {
  /** Current value of the "Image Source" field. */
  imageSource: string | null | undefined;
  /** The row's image source before editing (undefined when creating). */
  previousImageSource?: string | null;
  /** A browsed/pasted file that ImageSource already uploaded. */
  uploaded: UploadedImage | null;
}

export async function imageColumns(
  change: ImageChange | undefined,
  entity: ImageEntity,
  name: string
) {
  if (!change) {
    return undefined;
  }
  return resolveImageColumns({ ...change, entity, name });
}
