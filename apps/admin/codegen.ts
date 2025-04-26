import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: 'http://localhost:3004/graphql',
  documents: ['src/**/*.tsx', 'src/**/*.graphql'],
  ignoreNoDocuments: true,
  hooks: { afterAllFileWrite: ['prettier --write'] },
  generates: {
    './src/graphql/generated/types.ts': {
      plugins: ['typescript', 'typescript-operations', 'typescript-react-query'],
      config: {
        skipTypeName: true,
        reactQueryVersion: 5,
        fetcher: {
          func: '@/utils/graphqlRequestClient#fetchGraphQL',
          isReactHook: false,
          importFrom: '@/utils/graphqlRequestClient',
        },
        useTypeImports: false,
        exposeQueryKeys: true,
        exposeMutationKeys: true,
        reactQueryOptions: {
          staleTime: 10000,
          refetchOnWindowFocus: false,
        },
      },
    },
  },
};

export default config;
