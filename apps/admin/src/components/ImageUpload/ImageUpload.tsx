import { useState } from 'react';
import { Text } from '@mantine/core';
import { Dropzone, FileWithPath, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { ImagePreview } from '@/components/ImagePreview/ImagePreview';

interface ImageUploadProps {
  onFilesChange: (files: FileWithPath[]) => void;
  onExistingImageChange?: (image: string | undefined) => void;
  existingImage?: string;
  label?: string;
  maxFiles?: number;
}

export function ImageUpload({
  onFilesChange,
  onExistingImageChange,
  existingImage,
  label = 'Drop Image Here',
  maxFiles = 1,
}: ImageUploadProps) {
  const [files, setFiles] = useState<FileWithPath[]>([]);

  const handleFilesChange = (newFiles: FileWithPath[]) => {
    if (maxFiles === 1) {
      setFiles(newFiles.slice(0, 1));
      onFilesChange(newFiles.slice(0, 1));
    } else {
      setFiles(newFiles);
      onFilesChange(newFiles);
    }
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    onFilesChange(newFiles);
  };

  const handleRemoveExisting = () => {
    if (onExistingImageChange) {
      onExistingImageChange(undefined);
    }
  };

  return (
    <>
      <Dropzone accept={IMAGE_MIME_TYPE} onDrop={handleFilesChange} maxFiles={maxFiles} mt="md">
        <Text ta="center">{label}</Text>
      </Dropzone>

      <ImagePreview
        files={files}
        existingImage={existingImage}
        onRemove={handleRemoveFile}
        onRemoveExisting={handleRemoveExisting}
      />
    </>
  );
}
