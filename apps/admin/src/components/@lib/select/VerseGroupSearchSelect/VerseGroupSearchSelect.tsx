import { FC, useMemo, useState } from 'react';
import { battleRoundName } from '@battlerapph/utils';
import { useDebouncedValue } from '@mantine/hooks';
import { useSearchVerseGroupsQuery } from '@/api/battles';
import { AsyncSelect } from '../AsyncSelect/AsyncSelect';

type VerseGroupSearchSelectProps = {
  value: string;
  onChange: (value: string | null) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  currentBattleId?: string;
  localGroups?: Array<{ id: string; label: string }>;
  comboboxProps?: React.ComponentProps<typeof AsyncSelect>['comboboxProps'];
};

export const VerseGroupSearchSelect: FC<VerseGroupSearchSelectProps> = ({
  value,
  onChange,
  label = 'Target verse group',
  error,
  placeholder = 'Search verse groups across battles',
  currentBattleId,
  localGroups = [],
  comboboxProps,
}) => {
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText] = useDebouncedValue(searchText, 300);

  const { data, isFetching } = useSearchVerseGroupsQuery(
    {
      query: debouncedSearchText || undefined,
      limit: 20,
    },
    {
      enabled: Boolean(debouncedSearchText) || Boolean(value),
    }
  );

  const options = useMemo(() => {
    const unique = new Map<string, string>();

    for (const group of localGroups) {
      unique.set(group.id, group.label);
    }

    for (const group of data ?? []) {
      const groupLabel =
        group.label?.trim() || `${battleRoundName(group.roundNumber)} · ${group.speaker}`;
      const battleLabel = group.battleName?.trim() || group.battleId || 'Unknown battle';
      const prefix =
        currentBattleId && group.battleId === currentBattleId ? '' : `${battleLabel} · `;
      unique.set(group.id, `${prefix}${groupLabel}`);
    }

    return Array.from(unique.entries()).map(([optionValue, optionLabel]) => ({
      value: optionValue,
      label: optionLabel,
    }));
  }, [currentBattleId, data, localGroups]);

  const isSearching = isFetching || searchText !== debouncedSearchText;

  return (
    <AsyncSelect
      label={label}
      placeholder={placeholder}
      name="targetVerseGroupId"
      required={false}
      error={error}
      value={value}
      onChange={onChange}
      onBlur={() => {}}
      data={options}
      searchValue={searchText}
      onSearchChange={setSearchText}
      comboboxProps={comboboxProps}
      loading={isSearching}
    />
  );
};
