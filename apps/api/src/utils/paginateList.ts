import { Model } from 'mongoose';
import { FilterInput } from 'src/types/filter.type';

export const paginateList = async <T>(
  filters: FilterInput,
  model: Model<T>,
) => {
  const query = {};

  const hasLimitAndPageFilter = filters?.limit && filters?.page;
  const skip = hasLimitAndPageFilter ? filters?.limit * (filters?.page - 1) : 1;
  const limit = filters?.limit ?? 10;

  if (filters?.searchText && filters?.queryField) {
    query[filters.queryField] = { $regex: filters.searchText, $options: 'i' };
  }

  const data = await model.find(query).skip(skip).limit(limit);
  const count = await model.countDocuments(query);

  return {
    data,
    meta: {
      totalCount: count,
      totalPages: Math.ceil(count / limit) ?? 0,
      currentPage: filters?.page ?? 1,
    },
  };
};
