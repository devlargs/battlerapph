import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useBattleOptionsQuery, useBattleQuery } from '@/api/battles';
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

  const { data: searchData, isFetching } = useBattleOptionsQuery(debouncedSearchText, 20, {
    enabled: Boolean(debouncedSearchText) || Boolean(value),
  });

  const { data: selectedBattle } = useBattleQuery(value, { enabled: Boolean(value) });

  const battles = useMemo(() => searchData ?? [], [searchData]);

  const options = useMemo(() => {
    const unique = new Map<string, string>();

    if (value && selectedBattle?.name) {
      unique.set(value, selectedBattle.name);
    }

    battles.forEach((battle) => {
      unique.set(battle.id, battle.name);
    });

    return Array.from(unique.entries()).map(([battleValue, battleLabel]) => ({
      value: battleValue,
      label: battleLabel,
    }));
  }, [battles, selectedBattle?.name, value]);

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
