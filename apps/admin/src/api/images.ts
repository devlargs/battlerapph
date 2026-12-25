import {
  imageCopyColumns,
  removeStoredImage,
  resolveImageColumns,
  uploadImageCopies,
  type ImageCopies,
  type ImageEntity,
  type UploadedImage,
} from '@/lib/images';
import { supabase } from '@/lib/supabase';
import { unwrap } from './client';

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

const COPY_TABLES = { emcee: 'emcees', event: 'events', location: 'locations' } as const;

/**
 * `imageColumns` plus the small copies the website uses, for the entities that have them.
 * Call `removeReplaced` once the row is saved: it drops the files the save replaced.
 */
export async function imageColumnsWithCopies(
  change: ImageChange | undefined,
  entity: keyof typeof COPY_TABLES,
  name: string,
  saved?: { id: string; image: string | null | undefined }
) {
  const image = await imageColumns(change, entity, name);
  if (!image) {
    return { values: undefined, removeReplaced: () => undefined };
  }
  const copies = await uploadImageCopies(image.image, entity, name);
  const columns = imageCopyColumns(entity);
  const previous = saved
    ? (unwrap(
        await supabase
          .from(COPY_TABLES[entity])
          .select(columns.join(', '))
          .eq('id', saved.id)
          .maybeSingle()
      ) as Partial<ImageCopies> | null)
    : null;
  return {
    values: { ...image, ...copies },
    removeReplaced: () => {
      if (saved && image.image !== saved.image) {
        void removeStoredImage(saved.image);
      }
      for (const column of columns) {
        if (previous?.[column] !== copies[column]) {
          void removeStoredImage(previous?.[column]);
        }
      }
    },
  };
}
