import { useState } from 'react';
import { Loader, Select } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useEmceeOptionsQuery } from '@/api/emcees';
import { useJudgesQuery } from '@/api/judges';
import type { JudgeChoice } from '@/pages/Verses/lib/judging-cards';

const NEW_PREFIX = 'new:';

const toValue = (judge: JudgeChoice) => judge.id ?? `${NEW_PREFIX}${judge.name}`;
const isSameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

type JudgeSelectProps = {
  value: JudgeChoice | null;
  onChange: (judge: JudgeChoice | null) => void;
  /** Judges on other cards and the battle's emcees. */
  unavailable: JudgeChoice[];
  error?: string | null;
};

/** One search over emcees and other judges; a name neither has can be added. */
export function JudgeSelect({ value, onChange, unavailable, error }: JudgeSelectProps) {
  const [search, setSearch] = useState(value?.name ?? '');
  const [debouncedSearch] = useDebouncedValue(search.trim(), 250);
  const isSearch = (text: string) => text !== '' && text !== value?.name;
  const enabled = isSearch(debouncedSearch);

  const emcees = useEmceeOptionsQuery(debouncedSearch, 20, { enabled });
  const judges = useJudgesQuery({ search: debouncedSearch, limit: 20 }, { enabled });
  const isSearching =
    isSearch(search.trim()) &&
    (search.trim() !== debouncedSearch || emcees.isFetching || judges.isFetching);

  const emceeChoices: JudgeChoice[] = enabled
    ? (emcees.data ?? []).map((emcee) => ({ id: emcee.id, name: emcee.alias }))
    : [];
  const judgeChoices: JudgeChoice[] = enabled ? (judges.data?.items ?? []) : [];
  const canAdd =
    enabled &&
    !isSearching &&
    emcees.isSuccess &&
    judges.isSuccess &&
    ![...emceeChoices, ...judgeChoices, ...unavailable].some((judge) =>
      isSameName(judge.name, debouncedSearch)
    );
  const newChoices: JudgeChoice[] = canAdd ? [{ id: null, name: debouncedSearch }] : [];

  if (value) {
    const group = !value.id
      ? newChoices
      : value.id.startsWith('emc_')
        ? emceeChoices
        : judgeChoices;
    if (!group.some((judge) => toValue(judge) === toValue(value))) {
      group.push(value);
    }
  }

  const taken = new Set(unavailable.map(toValue));
  const toItems = (choices: JudgeChoice[]) =>
    choices
      .filter((judge) => !taken.has(toValue(judge)))
      .map((judge) => ({ value: toValue(judge), label: judge.name }));
  const choices = new Map(
    [...emceeChoices, ...judgeChoices, ...newChoices].map((judge) => [toValue(judge), judge])
  );

  return (
    <Select
      label="Judge"
      placeholder="Type a name"
      searchable
      clearable
      data={[
        { group: 'Emcees', items: toItems(emceeChoices) },
        { group: 'Other judges', items: toItems(judgeChoices) },
        { group: 'New judge', items: toItems(newChoices) },
      ].filter((group) => group.items.length > 0)}
      value={value ? toValue(value) : null}
      onChange={(next) => onChange(next ? (choices.get(next) ?? null) : null)}
      searchValue={search}
      onSearchChange={setSearch}
      renderOption={({ option }) =>
        option.value.startsWith(NEW_PREFIX) ? `Add “${option.label}”` : option.label
      }
      nothingFoundMessage={
        isSearching
          ? 'Searching…'
          : !search.trim()
            ? 'Type a name'
            : 'Nobody else to pick by that name'
      }
      rightSection={isSearching ? <Loader size="xs" /> : undefined}
      error={error}
    />
  );
}
