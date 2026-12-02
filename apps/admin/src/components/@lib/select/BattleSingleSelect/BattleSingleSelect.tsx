import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetBattlesQuery, useGetBattleVersesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';
import { AsyncSelect } from '../AsyncSelect';

interface BattleSingleSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string | null) => void;
  label?: string;
  placeholder?: string;
  comboboxProps?: React.ComponentProps<typeof AsyncSelect>['comboboxProps'];
}

export const BattleSingleSelect: FC<BattleSingleSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  label,
  placeholder,
  comboboxProps,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebouncedValue(searchText, 300);

  const { data: searchData, isFetching } = useGetBattlesQuery(
    {
      filters: debouncedSearchText
        ? {
            name: {
              contains: debouncedSearchText,
            },
            limit: 20,
          }
        : { limit: 20 },
    },
    {
      enabled: Boolean(debouncedSearchText) || Boolean(value),
    },
  );

  const { data: selectedBattleData } = useGetBattleVersesQuery(
    { id: value },
    { enabled: Boolean(value) },
  );

  const battles = searchData?.battles.edges.map((edge) => edge.node) || [];

  const options = useMemo(() => {
    const unique = new Map<string, string>();

    if (value && selectedBattleData?.battle?.name) {
      unique.set(value, selectedBattleData.battle.name);
    }

    battles.forEach((battle) => {
      unique.set(battle._id, battle.name);
    });

    return Array.from(unique.entries()).map(([battleValue, battleLabel]) => ({
      value: battleValue,
      label: battleLabel,
    }));
  }, [battles, selectedBattleData?.battle?.name, value]);

  const isSearching = isFetching || searchText !== debouncedSearchText;

  return (
    <AsyncSelect
      placeholder={placeholder || 'Search and select battle'}
      label={label || 'Battle'}
      name={name}
      required={required}
      error={error}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      data={options}
      searchValue={searchText}
      onSearchChange={setSearchText}
      comboboxProps={comboboxProps}
      loading={isSearching}
    />
  );
};
