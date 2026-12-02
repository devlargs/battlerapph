import { useMemo } from 'react';
import { useGetTechniquesQuery } from '@/graphql/generated/types';

export type TechniqueOption = { value: string; label: string };

/**
 * Fetches the techniques collection and exposes it as MultiSelect options
 * (value = label = technique name) so verse-group techniques are driven by
 * the database rather than a hardcoded list.
 */
export function useTechniqueOptions(): {
  options: TechniqueOption[];
  isLoading: boolean;
} {
  const { data, isLoading } = useGetTechniquesQuery({
    filters: { limit: 1000, page: 1 },
  });

  const options = useMemo<TechniqueOption[]>(() => {
    const nodes = data?.techniques?.edges ?? [];
    return nodes
      .map(({ node }) => ({ value: node.name, label: node.name }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [data]);

  return { options, isLoading };
}

/**
 * Ensures already-selected technique values still render even if they are not
 * present in the fetched options (e.g. legacy values or a deleted technique).
 */
export function withSelectedTechniqueOptions(
  options: TechniqueOption[],
  selected: string[],
): TechniqueOption[] {
  const known = new Set(options.map((option) => option.value));
  const extras = selected
    .filter((value) => value && !known.has(value))
    .map((value) => ({ value, label: value }));
  return extras.length > 0 ? [...options, ...extras] : options;
}
