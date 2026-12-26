import { FC } from 'react';
import { Select } from '@mantine/core';
import { PROVINCE_LIST } from '@/constants/philippines';
import { CustomSelectProps } from '@/types/select';

export const ProvinceSelect: FC<CustomSelectProps> = ({
  required,
  error,
  value,
  onChange,
  onBlur,
  name,
  disabled,
}) => {
  const options = PROVINCE_LIST.map((province) => ({
    value: province.name,
    label: province.name,
  }));

  return (
    <Select
      id={name}
      name={name}
      label="Province"
      placeholder="Select a province"
      data={options}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      required={required}
      disabled={disabled}
      searchable
      selectFirstOptionOnChange
      allowDeselect={false}
      nothingFoundMessage="No province found"
    />
  );
};
