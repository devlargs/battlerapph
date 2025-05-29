import { FC, useState } from 'react';
import { MultiSelect } from '@mantine/core';
import { CustomSelectProps } from '@/types/select';

interface CreatableMultiSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  disableDropdown?: boolean;
}

export const CreatableMultiSelect: FC<CreatableMultiSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  placeholder = 'Press enter to add',
  label = 'Items',
  disableDropdown,
}) => {
  const [searchValue, setSearchValue] = useState('');

  const handleSearchChange = (val: string) => {
    setSearchValue(val);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && searchValue.trim()) {
      event.preventDefault();
      const newValue = searchValue.trim();
      if (!value.includes(newValue)) {
        onChange([...value, newValue]);
      }
      setSearchValue('');
    }
  };

  return (
    <MultiSelect
      label={label}
      placeholder={placeholder}
      data={value.map((item) => ({ value: item, label: item }))}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      searchable
      searchValue={searchValue}
      onSearchChange={handleSearchChange}
      onKeyDown={handleKeyDown}
      name={name}
      required={required}
      error={error}
      disabled={disabled}
      {...(disableDropdown && {
        dropdownOpened: false,
        maxDropdownHeight: 0,
        rightSection: <div style={{ display: 'none' }} />,
        rightSectionWidth: 0,
      })}
    />
  );
};
