import { FC, useMemo } from 'react';
import { ComboboxItem, OptionsFilter } from '@mantine/core';
import { useVerseGroupNamesQuery } from '@/api/battles';
import { hasEveryWord, nameVerseGroup } from '@/pages/Verses/lib/verse-group-names';
import { AsyncSelect } from '../AsyncSelect/AsyncSelect';

type VerseGroupSearchSelectProps = {
  value: string;
  onChange: (value: string | null) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  currentBattleId?: string;
  /** The open battle's groups as they are in the editor, saved or not. */
  localGroups?: Array<{ id: string; label: string; speaker: string }>;
  comboboxProps?: React.ComponentProps<typeof AsyncSelect>['comboboxProps'];
};

export const VerseGroupSearchSelect: FC<VerseGroupSearchSelectProps> = ({
  value,
  onChange,
  label = 'Target verse group',
  error,
  placeholder = 'Search by name, emcee or battle',
  currentBattleId,
  localGroups = [],
  comboboxProps,
}) => {
  const { data, isLoading, isError } = useVerseGroupNamesQuery();

  const { options, filter } = useMemo(() => {
    const groups = [
      ...localGroups.map((group) => ({
        value: group.id,
        label: group.label,
        searched: `${group.label} ${group.speaker}`,
      })),
      ...(data ?? [])
        .filter((group) => group.battleId !== currentBattleId)
        .map((group) => {
          const name = nameVerseGroup(group);
          return { value: group.id, label: name, searched: `${name} ${group.speaker}` };
        }),
    ];
    const searchedById = new Map(groups.map((group) => [group.value, group.searched]));
    const keepMatches: OptionsFilter = ({ options: shown, search }) =>
      shown.filter((option) =>
        hasEveryWord(searchedById.get((option as ComboboxItem).value) ?? '', search)
      );

    return {
      options: groups.map((group) => ({ value: group.value, label: group.label })),
      filter: keepMatches,
    };
  }, [currentBattleId, data, localGroups]);

  return (
    <AsyncSelect
      label={label}
      placeholder={placeholder}
      name="targetVerseGroupId"
      required={false}
      error={error ?? (isError ? 'The verse groups of other battles did not load.' : undefined)}
      value={value}
      onChange={onChange}
      onBlur={() => {}}
      data={options}
      filter={filter}
      comboboxProps={comboboxProps}
      loading={isLoading}
      resolving={isLoading}
    />
  );
};
