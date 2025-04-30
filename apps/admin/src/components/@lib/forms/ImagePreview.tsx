import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { ActionIcon, Image, SimpleGrid, Text } from '@mantine/core';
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

  const previews = files.map((file, index) => {
    const imageUrl = URL.createObjectURL(file);
    return (
      <div key={index} style={{ position: 'relative' }}>
        <Image
          src={imageUrl}
          onLoad={() => URL.revokeObjectURL(imageUrl)}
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
          onClick={() => onRemove(index)}
        >
          <FiX size={14} />
        </ActionIcon>
      </div>
    );
  });

  const existingImagePreview = existingImage ? (
    <div style={{ position: 'relative' }}>
      <Image
        src={existingImage}
        onError={(e) => {
          console.error('Error loading existing image:', e);
          setError(`Failed to load image: ${existingImage}`);
        }}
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

  return (
    <SimpleGrid cols={{ base: 1, sm: 4 }}>
      {existingImagePreview}
      {previews}
    </SimpleGrid>
  );
}
