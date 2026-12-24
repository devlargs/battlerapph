import { useMutation, useQuery } from '@tanstack/react-query';
import { uploadImage } from '@/lib/images';
import { SUGGESTIONS_BUCKET, supabase } from '@/lib/supabase';
import { queryClient } from '@/utils/queryClient';
import { unwrap } from './client';
import { emceeKeys, saveEmcee, type Emcee } from './emcees';

const SIGNED_URL_SECONDS = 60 * 60;

/** An avatar suggestion is either a pasted https link or a path in the suggestions bucket. */
export const isPictureLink = (content: string) => /^https:\/\//i.test(content);

const bucket = () => supabase.storage.from(SUGGESTIONS_BUCKET);

async function fetchSuggestedPictureUrl(content: string): Promise<string> {
  if (isPictureLink(content)) {
    return content;
  }
  return unwrap(await bucket().createSignedUrl(content, SIGNED_URL_SECONDS)).signedUrl;
}

export function useSuggestedPictureQuery(content: string) {
  return useQuery({
    queryKey: ['suggested-picture', content],
    queryFn: () => fetchSuggestedPictureUrl(content),
    staleTime: (SIGNED_URL_SECONDS / 2) * 1000,
  });
}

/** Best-effort removal of a deleted suggestion's picture; links and failures are ignored. */
export async function removeSuggestedPicture(content: string): Promise<void> {
  if (isPictureLink(content)) {
    return;
  }
  await bucket()
    .remove([content])
    .catch(() => undefined);
}

export interface ApplySuggestedPicture {
  emcee: Pick<Emcee, 'id' | 'alias' | 'image'>;
  /** The feedback's content: a link or a stored picture. */
  content: string;
  /** A copy the admin saved by hand, used instead of downloading the link. */
  savedCopy?: File;
}

/** Makes the suggested picture the emcee's picture, stored like a browsed file. */
export async function applySuggestedPicture({ emcee, content, savedCopy }: ApplySuggestedPicture) {
  const file =
    savedCopy ?? (isPictureLink(content) ? null : unwrap(await bucket().download(content)));
  const uploaded = file ? await uploadImage(file, 'emcee', emcee.alias) : null;
  return saveEmcee({
    id: emcee.id,
    input: {},
    image: { imageSource: uploaded?.image ?? content, uploaded },
    currentName: emcee.alias,
    currentImage: emcee.image,
  });
}

export function useApplySuggestedPicture() {
  return useMutation({
    mutationFn: applySuggestedPicture,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: emceeKeys.all }),
  });
}
