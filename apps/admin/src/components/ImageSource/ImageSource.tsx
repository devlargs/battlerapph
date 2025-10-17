import { useState } from 'react';
import { Text, TextInput } from '@mantine/core';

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
}

const ImageSource = <T extends string>({ isSubmitting, field }: ImageSourceProps<T>) => {
  const [hasError, setHasError] = useState(false);

  return (
    <>
      <TextInput
        disabled={isSubmitting}
        label="Image Source"
        id={field.name}
        name={field.name}
        value={field.state.value ?? ''}
        onBlur={field.handleBlur}
        onChange={(e) => {
          setHasError(false);
          field.handleChange(e.target.value as T);
        }}
      />
      {field.state.value && !hasError && (
        <img src={field.state.value ?? ''} alt="Source" onError={() => setHasError(true)} />
      )}
      {hasError && (
        <Text c="red" size="sm" mt="xs">
          Invalid Image URL
        </Text>
      )}
    </>
  );
};

export default ImageSource;
