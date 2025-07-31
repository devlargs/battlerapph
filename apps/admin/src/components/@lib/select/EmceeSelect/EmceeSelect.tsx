import { FC } from 'react';
import { CustomSelectProps } from '@/types/select';
import { AsyncMultiSelect } from '../AsyncMultiSelect';

interface EmceeSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
}

export const EmceeSelect: FC<EmceeSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
}) => {
  return (
    <AsyncMultiSelect
      placeholder="Select emcees"
      label="Emcee"
      name={name}
      required={required}
      error={error}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
    />
  );
};
