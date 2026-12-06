import { FC } from 'react';
import { BATTLE_TYPES, battleTypeLongLabel } from '@battlerapph/utils';
import { Select } from '@mantine/core';
import { CustomSelectProps } from '@/types/select';

export const BattleTypeSelect: FC<CustomSelectProps> = ({
  name,
  value,
  onBlur,
  onChange,
  disabled,
}) => {
  return (
    <Select
      label="Battle Type"
      required
      placeholder="Select Battle Type"
      id={name}
      name={name}
      value={value}
      onBlur={onBlur}
      onChange={onChange}
      data={BATTLE_TYPES.map((type) => ({
        value: type,
        label: battleTypeLongLabel(type),
      }))}
      disabled={disabled}
    />
  );
};
