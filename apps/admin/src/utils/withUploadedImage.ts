import { UploadResponse } from '@/hooks/useFileUpload';

/**
 * Attaches an already uploaded image to a mutation input.
 *
 * Browsing or pasting an image in the ImageSource field uploads it right away, so the
 * API is handed the resulting key and blur hash instead of the image source alone,
 * which would make it download and upload the very same image a second time.
 *
 * @param input - The mutation input to attach the uploaded image to
 * @param uploadResult - The upload response, or null when nothing was uploaded
 * @returns The input, with the uploaded image attached when there is one
 */
export function withUploadedImage<
  T extends { image?: string | null; imageBlurHash?: string | null },
>(input: T, uploadResult: UploadResponse | null): T {
  if (!uploadResult) {
    return input;
  }

  return {
    ...input,
    image: uploadResult.image,
    imageBlurHash: uploadResult.imageBlurHash,
  };
}
