import { GraphQLClient } from 'graphql-request';
import { STORAGE } from '@/constants/storage';

export const getGraphQLClient = () => {
  const token = localStorage.getItem(STORAGE.accessToken);

  return new GraphQLClient(import.meta.env.VITE_API_URL, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
};

export const fetchGraphQL = <TData, TVariables>(
  query: string,
  variables?: TVariables,
  options?: RequestInit['headers']
): (() => Promise<TData>) => {
  return async () => {
    const client = getGraphQLClient();
    return client.request<TData>(query, variables as any, options);
  };
};

export default getGraphQLClient();
