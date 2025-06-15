import { Model } from 'mongoose';
import { FilterInput } from 'src/types';
import { ValidationError } from 'src/types/errors';

// @deprecated
// Legacy function that supports cursor based pagination
export const paginateList = async <T>(
  filters: FilterInput,
  model: Model<T>,
) => {
  const query: any = {};
  const cursorQuery: any = {};
  const isForwardPagination = !filters?.before;

  if (filters?.after) {
    const afterDoc: any = await model.findOne({ _id: filters.after });
    if (afterDoc) {
      cursorQuery.createdAt = { $lt: afterDoc.createdAt };
    }
  } else if (filters?.before) {
    const beforeDoc: any = await model.findOne({ _id: filters.before });
    if (beforeDoc) {
      cursorQuery.createdAt = { $gt: beforeDoc.createdAt };
    }
  }

  if (
    (filters?.searchText && !filters?.queryField) ||
    (filters?.queryField && !filters?.searchText)
  ) {
    throw new ValidationError(
      'Both `searchText` and `queryField` must be provided together.',
    );
  }

  if (filters?.searchText && filters?.queryField) {
    query[filters.queryField] = { $regex: filters.searchText, $options: 'i' };
  }

  const limit = filters?.first ?? filters?.last ?? 10;

  let data = await model
    .find({ ...query, ...cursorQuery })
    .sort({ createdAt: isForwardPagination ? -1 : 1 }) // Sort by createdAt
    .limit(limit + 1);

  const totalCount = await model.countDocuments(query);
  const totalPages = Math.ceil(totalCount / limit);

  const hasMore = data.length > limit;
  data = data.slice(0, limit);

  const hasNextPage = isForwardPagination ? hasMore : !!filters?.before;
  const hasPreviousPage = isForwardPagination ? !!filters?.after : hasMore;

  const tempEdges = data.map((item) => ({
    node: item,
  }));

  const edges = !isForwardPagination ? tempEdges.reverse() : tempEdges;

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
