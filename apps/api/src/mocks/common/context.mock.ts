import { GraphQLContext } from '../../types/context';

export const mockContext: GraphQLContext = {
  req: {
    user: {
      id: 'user_123',
      role: 'user',
    },
  },
} as any;
