import { FC } from 'react';
import { MultiSelect } from '@mantine/core';
import { useGetAllEmceesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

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
  const { data } = useGetAllEmceesQuery();

  const emcees = data?.emcees.edges.map((edge) => edge.node);

  return (
    <MultiSelect
      placeholder="Select emcees"
      label="Emcee"
      data={emcees?.map((emcee) => ({
        value: emcee._id,
        label: emcee.alias,
      }))}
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
