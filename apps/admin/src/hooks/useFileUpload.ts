import { useMutation } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { STORAGE } from '@/constants/storage';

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

export interface UploadResponse {
  /** S3 key of the uploaded image */
  image: string;
  imageBlurHash: string;
  /** Publicly reachable URL of the uploaded image */
  imageUrl: string;
}

export interface UploadFileOptions {
  folder: FolderType;
  filename: string;
}

export const useFileUpload = () => {
  return useMutation({
    mutationKey: ['uploadFile'],
    mutationFn: async ({
      file,
      options,
    }: {
      file: File;
      options: UploadFileOptions;
    }): Promise<UploadResponse> => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', options.folder);
      formData.append('filename', options.filename);

      const response = await fetch(import.meta.env.VITE_UPLOAD_API_URL, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem(STORAGE.accessToken)}`,
        },
      });

      if (!response.ok) {
        notifications.show({
          title: 'Upload failed',
          message: '',
          color: 'red',
        });
      }

      return response.json();
    },
  });
};
