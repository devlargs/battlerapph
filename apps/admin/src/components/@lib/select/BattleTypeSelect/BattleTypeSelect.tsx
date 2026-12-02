import { FC } from 'react';
import { Select } from '@mantine/core';
import type { BattleType } from '@/types/database';
import { CustomSelectProps } from '@/types/select';

const options = ['ONE_VS_ONE', 'TWO_VS_TWO', 'THREE_VS_THREE', 'FIVE_VS_FIVE', 'ROYAL_RUMBLE'];

const getLabel = (value: BattleType) => {
  switch (value) {
    case 'ONE_VS_ONE':
      return '1 on 1';
    case 'TWO_VS_TWO':
      return '2 on 2';
    case 'THREE_VS_THREE':
      return '3 on 3';
    case 'FIVE_VS_FIVE':
      return '5 on 5';
    case 'ROYAL_RUMBLE':
      return 'Royal Rumble';
  }
};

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
      data={options.map((q) => ({
        value: q,
        label: getLabel(q as BattleType),
      }))}
      disabled={disabled}
    />
  );
};
