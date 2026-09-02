import { FC, useMemo, useState } from 'react';
import { useDebouncedValue } from '@mantine/hooks';
import { useGetJudgesByIdQuery, useGetJudgesQuery } from '@/graphql/generated/types';
import { CustomSelectProps } from '@/types/select';
import { AsyncSelect } from '../AsyncSelect';

interface JudgeSingleSelectProps extends Omit<CustomSelectProps, 'onChange' | 'value'> {
  value: string;
  onChange: (value: string | null) => void;
  label?: string;
  placeholder?: string;
}

export const JudgeSingleSelect: FC<JudgeSingleSelectProps> = ({
  name,
  required,
  error,
  value,
  onChange,
  onBlur,
  disabled,
  label,
  placeholder,
}) => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebouncedValue(searchText, 300);

  const { data, isFetching } = useGetJudgesQuery(
    {
      filters: debouncedSearchText
        ? {
            name: {
              contains: debouncedSearchText,
            },
          }
        : undefined,
    },
    {
      enabled: !!debouncedSearchText,
    }
  );

  const searchJudges = data?.judges.edges.map((edge) => edge.node) || [];

  const missingJudgeIds = useMemo(() => {
    const searchJudgeIds = new Set(searchJudges.map((judge) => judge._id));
    return value && !searchJudgeIds.has(value) ? [value] : [];
  }, [value, searchJudges]);

  const { data: missingJudgesData } = useGetJudgesByIdQuery(
    { ids: missingJudgeIds },
    {
      enabled: missingJudgeIds.length > 0,
    }
  );

  const missingJudges = missingJudgesData?.getJudgesById || [];

  const judges = useMemo(() => {
    const allJudges = [...searchJudges, ...missingJudges];
    const uniqueJudges = new Map();

    allJudges.forEach((judge) => {
      if (!uniqueJudges.has(judge._id)) {
        uniqueJudges.set(judge._id, judge);
      }
    });

    return Array.from(uniqueJudges.values());
  }, [searchJudges, missingJudges]);

  const options = judges.map((judge) => ({
    value: judge._id,
    label: judge.name,
  }));

  const handleSearchChange = (searchValue: string) => {
    setSearchText(searchValue);
  };

  const isSearching = isFetching || searchText !== debouncedSearchText;

  return (
    <AsyncSelect
      placeholder={placeholder || 'Search and select judge'}
      label={label || 'Judge'}
      name={name}
      required={required}
      error={error}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      disabled={disabled}
      data={options}
      searchValue={searchText}
      onSearchChange={handleSearchChange}
      loading={isSearching}
    />
  );
};
