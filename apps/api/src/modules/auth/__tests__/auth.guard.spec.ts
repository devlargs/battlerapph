import { ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Test, TestingModule } from '@nestjs/testing';
import { GraphQLAuthGuard } from '../auth.guard';

describe('GraphQLAuthGuard', () => {
  let guard: GraphQLAuthGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GraphQLAuthGuard],
    }).compile();

    guard = module.get<GraphQLAuthGuard>(GraphQLAuthGuard);

    jest.clearAllMocks();
  });

  describe('getRequest', () => {
    it('should be defined', () => {
      expect(guard).toBeDefined();
    });

    it('should return request from GraphQL context', () => {
      const mockRequest = { user: { id: 'user_123' } };
      const mockContext = { req: mockRequest };
      const mockGqlContext = {
        getContext: jest.fn().mockReturnValue(mockContext),
      };

      jest
        .spyOn(GqlExecutionContext, 'create')
        .mockReturnValue(mockGqlContext as any);

      const mockExecutionContext = {} as ExecutionContext;
      const result = guard.getRequest(mockExecutionContext);

      expect(GqlExecutionContext.create).toHaveBeenCalledWith(
        mockExecutionContext,
      );
      expect(mockGqlContext.getContext).toHaveBeenCalled();
      expect(result).toBe(mockRequest);
    });

    it('should handle different request structures', () => {
      const mockRequest = {
        headers: { authorization: 'Bearer token123' },
        user: { id: 'user_456', role: 'admin' },
      };
      const mockContext = { req: mockRequest };
      const mockGqlContext = {
        getContext: jest.fn().mockReturnValue(mockContext),
      };

      jest
        .spyOn(GqlExecutionContext, 'create')
        .mockReturnValue(mockGqlContext as any);

      const mockExecutionContext = {} as ExecutionContext;
      const result = guard.getRequest(mockExecutionContext);

      expect(result).toBe(mockRequest);
      expect(result.headers).toBeDefined();
      expect(result.user).toBeDefined();
    });

    it('should handle empty context', () => {
      const mockContext = { req: null };
      const mockGqlContext = {
        getContext: jest.fn().mockReturnValue(mockContext),
      };

      jest
        .spyOn(GqlExecutionContext, 'create')
        .mockReturnValue(mockGqlContext as any);

      const mockExecutionContext = {} as ExecutionContext;
      const result = guard.getRequest(mockExecutionContext);

      expect(result).toBeNull();
    });

    it('should create GqlExecutionContext from execution context', () => {
      const mockRequest = { user: { id: 'user_789' } };
      const mockContext = { req: mockRequest };
      const mockGqlContext = {
        getContext: jest.fn().mockReturnValue(mockContext),
      };

      const createSpy = jest
        .spyOn(GqlExecutionContext, 'create')
        .mockReturnValue(mockGqlContext as any);

      const mockExecutionContext = { switchToHttp: jest.fn() } as any;
      guard.getRequest(mockExecutionContext);

      expect(createSpy).toHaveBeenCalledTimes(1);
      expect(createSpy).toHaveBeenCalledWith(mockExecutionContext);
    });
  });
});
