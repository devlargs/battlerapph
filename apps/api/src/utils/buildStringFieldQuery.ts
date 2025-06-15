export const buildStringFieldQuery = <T extends Record<string, any>>(
  filters: T,
): Record<string, any> => {
  const query: Record<string, any> = {};

  for (const [field, filter] of Object.entries(filters)) {
    if (field === 'sortBy' || !filter) continue;
    if (field === 'sortOrder' || !filter) continue;

    const conditions: Record<string, any> = {};

    if (filter.contains) {
      conditions.$regex = filter.contains;
      conditions.$options = 'i';
    }

    if (filter.equals) {
      conditions.$eq = filter.equals;
    }

    if (filter.startsWith) {
      conditions.$regex = `^${filter.startsWith}`;
      conditions.$options = 'i';
    }

    if (filter.endsWith) {
      conditions.$regex = `${filter.endsWith}$`;
      conditions.$options = 'i';
    }

    if (filter.notContains) {
      conditions.$not = {
        $regex: filter.notContains,
        $options: 'i',
      };
    }

    if (Object.keys(conditions).length > 0) {
      query[field] = conditions;
    }
  }

  return query;
};
