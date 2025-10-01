import { useState } from 'react';
import { Text } from '@mantine/core';
import { Dropzone, FileWithPath, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { ImagePreview } from '@/components/ImagePreview/ImagePreview';

interface ImageUploadProps {
  onFilesChange: (files: FileWithPath[]) => void;
  onExistingImageChange?: (image: string | undefined) => void;
  existingImage?: string;
  label?: string;
  disabled?: boolean;
}

export function ImageUpload({
  onFilesChange,
  onExistingImageChange,
  existingImage,
  label = 'Drop Image Here',
  disabled,
}: ImageUploadProps) {
  const [files, setFiles] = useState<FileWithPath[]>([]);

  const handleFilesChange = (newFiles: FileWithPath[]) => {
    const file = newFiles[0];
    setFiles(file ? [file] : []);
    onFilesChange(file ? [file] : []);
  };

  const handleRemoveFile = () => {
    setFiles([]);
    onFilesChange([]);
  };

  const handleRemoveExisting = () => {
    if (onExistingImageChange) {
      onExistingImageChange(undefined);
    }
  };

  const hasPreview = files.length > 0 || existingImage;

  return (
    <>
      {!hasPreview && (
        <Dropzone
          accept={IMAGE_MIME_TYPE}
          onDrop={handleFilesChange}
          maxFiles={1}
          mt="md"
          disabled={disabled}
        >
          <Text ta="center">{label}</Text>
        </Dropzone>
      )}

      <ImagePreview
        files={files}
        existingImage={existingImage}
        onRemove={handleRemoveFile}
        onRemoveExisting={handleRemoveExisting}
      />
    </>
  );
}
