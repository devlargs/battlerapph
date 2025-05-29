import { FC } from 'react';
import { Select } from '@mantine/core';
import { BattleType } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';

const options = ['ONE_VS_ONE', 'TWO_VS_TWO', 'THREE_VS_THREE', 'FIVE_VS_FIVE', 'ROYAL_RUMBLE'];

const getLabel = (value: BattleType) => {
  switch (value) {
    case BattleType.OneVsOne:
      return '1 on 1';
    case BattleType.TwoVsTwo:
      return '2 on 2';
    case BattleType.ThreeVsThree:
      return '3 on 3';
    case BattleType.FiveVsFive:
      return '5 on 5';
    case BattleType.RoyalRumble:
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
