import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FiX } from 'react-icons/fi';
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Input,
  Loader,
  Radio,
  Text,
  TextInput,
} from '@mantine/core';
import { Dropzone, FileWithPath, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { uploadImage, type ImageEntity, type UploadedImage } from '@/lib/images';
import { showErrorToast } from '@/utils/showErrorToast';

type ImageSourceMode = 'file' | 'link' | 'clipboard';

interface Field<T> {
  name: string;
  state: {
    value: T | undefined | null;
  };
  handleBlur: React.FocusEventHandler<HTMLInputElement>;
  handleChange: (value: T) => void;
}

interface ImageSourceProps<T> {
  isSubmitting: boolean;
  field: Field<T>;
  /** Folder of the images bucket the browsed/pasted image is uploaded to */
  folder: ImageEntity;
  /** The record's name as it stands in the form; the uploaded file is slugged from it */
  getName: () => string | null | undefined;
  /**
   * Called with the result of a browse/clipboard upload so the form saves the
   * already uploaded image instead of downloading it again from its URL, and
   * with null whenever the source no longer points at that upload.
   */
  onUpload?: (uploadResult: UploadedImage | null) => void;
}

const ImageSource = <T extends string>({
  isSubmitting,
  field,
  folder,
  getName,
  onUpload,
}: ImageSourceProps<T>) => {
  const [mode, setMode] = useState<ImageSourceMode>('link');
  const [hasError, setHasError] = useState(false);
  const openFileBrowser = useRef<() => void>(null);

  const { mutateAsync: uploadFileAsync, isPending: isUploading } = useMutation({
    mutationFn: ({ file, name }: { file: File; name: string }) => uploadImage(file, folder, name),
  });

  const value = field.state.value ?? '';
  const disabled = isSubmitting || isUploading;

  const upload = async (file: File) => {
    const name = getName()?.trim();
    if (!name) {
      showErrorToast('Enter the name first. The picture file is named after it.');
      return;
    }
    setHasError(false);

    try {
      const uploadResult = await uploadFileAsync({ file, name });

      onUpload?.(uploadResult);
      field.handleChange(uploadResult.image as T);
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : 'Failed to upload image');
    }
  };

  // Keeps the document-level paste handler pointing at the latest field/props
  const uploadRef = useRef(upload);
  uploadRef.current = upload;

  const onDrop = (files: FileWithPath[]) => {
    const file = files[0];
    if (file) {
      void upload(file);
    }
  };

  useEffect(() => {
    if (mode !== 'clipboard' || disabled) {
      return;
    }

    const onPaste = (event: ClipboardEvent) => {
      const file = Array.from(event.clipboardData?.files ?? []).find((item) =>
        item.type.startsWith('image/')
      );

      if (file) {
        event.preventDefault();
        void uploadRef.current(file);
      }
    };

    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [mode, disabled]);

  const clearImage = () => {
    setHasError(false);
    onUpload?.(null);
    field.handleChange('' as T);
  };

  const preview =
    value && !hasError ? (
      <Box mt="md" style={{ position: 'relative', pointerEvents: 'all' }}>
        <img
          src={value}
          alt="Source"
          style={{ display: 'block', maxWidth: '100%' }}
          onError={() => setHasError(true)}
        />
        <ActionIcon
          variant="filled"
          color="red"
          size="sm"
          disabled={disabled}
          style={{ position: 'absolute', top: 5, right: 5 }}
          onClick={clearImage}
        >
          <FiX size={14} />
        </ActionIcon>
      </Box>
    ) : null;

  const placeholder = (message: string) => (
    <Box
      mih={120}
      mt="md"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {isUploading ? (
        <Loader size="sm" />
      ) : (
        <Text size="sm" c="dimmed">
          {message}
        </Text>
      )}
    </Box>
  );

  const body = () => {
    if (mode === 'link') {
      return (
        <TextInput
          disabled={disabled}
          id={field.name}
          name={field.name}
          value={value}
          onBlur={field.handleBlur}
          onChange={(e) => {
            setHasError(false);
            onUpload?.(null);
            field.handleChange(e.target.value as T);
          }}
        />
      );
    }

    if (mode === 'file') {
      return (
        <Dropzone
          accept={IMAGE_MIME_TYPE}
          activateOnClick={false}
          disabled={disabled}
          maxFiles={1}
          multiple={false}
          onDrop={onDrop}
          onReject={() => showErrorToast('Only a single image file is allowed')}
          openRef={openFileBrowser}
          radius="md"
          style={{ borderStyle: 'dashed' }}
        >
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Box>
              <Text fw={700} size="sm">
                Drag &amp; drop or browse files
              </Text>
              <Text size="xs" c="dimmed">
                Only a single image can be added
              </Text>
            </Box>
            <Button
              size="xs"
              disabled={disabled}
              onClick={() => openFileBrowser.current?.()}
              style={{ pointerEvents: 'all' }}
            >
              Browse
            </Button>
          </Group>
          {preview ?? placeholder('No files added yet')}
        </Dropzone>
      );
    }

    return (
      <Box
        p="md"
        style={{
          border: '1px dashed var(--mantine-color-dimmed)',
          borderRadius: 'var(--mantine-radius-md)',
        }}
      >
        <Text fw={700} size="sm">
          Press CTRL + V to paste
        </Text>
        <Text size="xs" c="dimmed">
          Only a single image can be pasted
        </Text>
        {preview ?? placeholder('No images pasted yet')}
      </Box>
    );
  };

  return (
    <Input.Wrapper label="Image Source" id={field.name}>
      {body()}

      {mode === 'link' && preview}

      {hasError && (
        <Text c="red" size="sm" mt="xs">
          Invalid Image URL
        </Text>
      )}

      <Radio.Group
        mt="sm"
        value={mode}
        onChange={(nextMode) => {
          setHasError(false);
          setMode(nextMode as ImageSourceMode);
        }}
      >
        <Group gap="lg">
          <Radio value="file" label="Browse File" disabled={disabled} />
          <Radio value="link" label="Via Link" disabled={disabled} />
          <Radio value="clipboard" label="Clipboard" disabled={disabled} />
        </Group>
      </Radio.Group>
    </Input.Wrapper>
  );
};

export default ImageSource;
