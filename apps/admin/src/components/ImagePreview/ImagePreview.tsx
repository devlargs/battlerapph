import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { ActionIcon, Image, Text } from '@mantine/core';
import { FileWithPath } from '@mantine/dropzone';

interface ImagePreviewProps {
  files: FileWithPath[];
  existingImage?: string;
  onRemove: (index: number) => void;
  onRemoveExisting?: () => void;
}

export function ImagePreview({
  files,
  existingImage,
  onRemove,
  onRemoveExisting,
}: ImagePreviewProps) {
  const [error, setError] = useState<string | null>(null);
  const [hasUploaded, setHasUploaded] = useState(false);

  const preview =
    files.length > 0 ? (
      <div style={{ position: 'relative' }}>
        <Image
          src={URL.createObjectURL(files[0])}
          onLoad={() => {
            URL.revokeObjectURL(URL.createObjectURL(files[0]));
            setHasUploaded(true);
          }}
          onError={() => {
            setError('Failed to load uploaded image');
          }}
        />
        <ActionIcon
          variant="filled"
          color="red"
          size="sm"
          style={{
            position: 'absolute',
            top: 5,
            right: 5,
          }}
          onClick={() => onRemove(0)}
        >
          <FiX size={14} />
        </ActionIcon>
      </div>
    ) : null;

  const existingImagePreview =
    !files.length && existingImage && !hasUploaded ? (
      <div style={{ position: 'relative' }}>
        <Image
          src={existingImage}
          onError={() => setError(`Failed to load image: ${existingImage}`)}
        />
        {onRemoveExisting && (
          <ActionIcon
            variant="filled"
            color="red"
            size="sm"
            style={{
              position: 'absolute',
              top: 5,
              right: 5,
            }}
            onClick={onRemoveExisting}
          >
            <FiX size={14} />
          </ActionIcon>
        )}
      </div>
    ) : null;

  if (error) {
    return (
      <div>
        <Text c="red" ta="center" mb="xs">
          {error}
        </Text>
        <Text size="sm" c="dimmed" ta="center">
          Please check the browser console for more details.
        </Text>
      </div>
    );
  }

  return <div>{preview || existingImagePreview}</div>;
}
