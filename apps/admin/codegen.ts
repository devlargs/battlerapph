import { CodegenConfig } from '@graphql-codegen/cli';

console.log(process.env.VITE_API_URL);

const config: CodegenConfig = {
  schema: 'http://localhost:3004/graphql',
  documents: ['src/**/*.tsx', '!src/gql/**/*'],
  generates: {
    './src/gql/': {
      preset: 'client',
      plugins: [],
    },
  },
};

export default config;
