import { Model } from 'mongoose';
import { FilterInput } from 'src/types';

export const paginateList = async <T>(
  filters: FilterInput,
  model: Model<T>,
) => {
  const query: any = {};

  const cursorQuery: any = {};

  if (filters?.after) {
    cursorQuery._id = { $gt: filters.after };
  } else if (filters?.before) {
    cursorQuery._id = { $lt: filters.before };
  }

  if (
    (filters?.searchText && !filters?.queryField) ||
    (filters?.queryField && !filters?.searchText)
  ) {
    throw new Error(
      'Both `searchText` and `queryField` must be provided together.',
    );
  }

  if (filters?.searchText && filters?.queryField) {
    query[filters.queryField] = { $regex: filters.searchText, $options: 'i' };
  }

  const limit = filters?.first ?? filters?.last ?? 10;
  const isForwardPagination = !!filters?.first;

  const data = await model
    .find({ ...query, ...cursorQuery })
    .sort({ _id: isForwardPagination ? 1 : -1 })
    .limit(limit + 1);

  const totalCount = await model.countDocuments(query);
  const totalPages = Math.ceil(totalCount / limit);

  const hasNextPage = data.length > limit;
  const hasPreviousPage = filters?.before ? data.length > 0 : false;

  const edges = data.slice(0, limit).map((item) => ({
    node: item,
  }));

  const pageInfo = {
    hasNextPage,
    hasPreviousPage,
    startCursor: edges.length > 0 ? edges[0].node._id.toString() : null,
    endCursor:
      edges.length > 0 ? edges[edges.length - 1].node._id.toString() : null,
    totalPages,
    totalCount,
  };

  return {
    edges,
    pageInfo,
  };
};
