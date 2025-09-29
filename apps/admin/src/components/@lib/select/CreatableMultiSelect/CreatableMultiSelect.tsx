import { FC, useRef, useState } from 'react';
import { MultiSelect } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { CustomSelectProps } from '@/types/select';

interface CreatableMultiSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  disableDropdown?: boolean;
  onlyPastingAllowed?: boolean;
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
  onlyPastingAllowed,
}) => {
  const [searchValue, setSearchValue] = useState('');
  const previousValueRef = useRef('');

  const handleSearchChange = (val: string) => {
    if (onlyPastingAllowed) {
      const isTyping = val.length === previousValueRef.current.length + 1;

      if (isTyping) {
        notifications.hide('only-pasting-allowed');
        notifications.show({
          title: 'Action not allowed',
          message: 'Only pasting is allowed',
          color: 'red',
          id: 'only-pasting-allowed',
        });
        return;
      }
    }

    previousValueRef.current = val;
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
      previousValueRef.current = '';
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
