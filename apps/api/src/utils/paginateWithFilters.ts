import { Model } from 'mongoose';
import { buildStringFieldQuery } from './buildStringFieldQuery';

export async function paginateWithFilters<T, F extends Record<string, any>>(
  model: Model<T>,
  filters: F,
) {
  const filterQuery = filters ? buildStringFieldQuery(filters) : {};
  const page = filters?.page || 1;
  const limit = filters?.limit || 10;
  const skip = (page - 1) * limit;

  // Merge custom query if provided
  const customQuery = (filters as any)?.customQuery || {};
  const query = { ...filterQuery, ...customQuery };

  const sortField = filters?.sortBy || Object.keys(filterQuery)[0];
  const sortDirection: 1 | -1 = filters?.sortOrder === 'desc' ? -1 : 1;

  const sort: Record<string, 1 | -1> = sortField
    ? { [sortField]: sortDirection }
    : { createdAt: -1 };

  const [docs, totalCount] = await Promise.all([
    model
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .collation({ locale: 'en', strength: 2 })
      .exec(),
    model.countDocuments(query),
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  return {
    edges: docs.map((node) => ({ node })),
    pageInfo: {
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      totalPages,
      totalCount,
      currentPage: page,
    },
  };
}
