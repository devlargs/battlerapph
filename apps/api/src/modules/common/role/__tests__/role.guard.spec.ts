import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenError } from '../../../../types/errors';
import { UserRole } from '../../../../types/user-roles.type';
import { RoleGuard } from '../role.guard';
import { RoleService } from '../role.service';

describe('RoleGuard', () => {
    let guard: RoleGuard;
    let reflector: Reflector;
    let roleService: RoleService;

    const mockRoleService = {
        hasAnyRole: jest.fn(),
    };

    const mockReflector = {
        getAllAndOverride: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RoleGuard,
                {
                    provide: RoleService,
                    useValue: mockRoleService,
                },
                {
                    provide: Reflector,
                    useValue: mockReflector,
                },
            ],
        }).compile();

        guard = module.get<RoleGuard>(RoleGuard);
        reflector = module.get<Reflector>(Reflector);
        roleService = module.get<RoleService>(RoleService);

        jest.clearAllMocks();
    });

    const createMockExecutionContext = (user: any): ExecutionContext => {
        const mockContext = {
            getHandler: jest.fn(),
            getClass: jest.fn(),
            switchToHttp: jest.fn(),
            getArgs: jest.fn(),
            getArgByIndex: jest.fn(),
            switchToRpc: jest.fn(),
            switchToWs: jest.fn(),
            getType: jest.fn(),
        };

        const mockRequest = {
            user,
        };

        jest.spyOn(GqlExecutionContext, 'create').mockReturnValue({
            getContext: jest.fn().mockReturnValue({ req: mockRequest }),
            getArgs: jest.fn(),
            getInfo: jest.fn(),
            getType: jest.fn(),
            getClass: jest.fn(),
            getHandler: jest.fn(),
            switchToHttp: jest.fn(),
            switchToRpc: jest.fn(),
            switchToWs: jest.fn(),
            getArgByIndex: jest.fn(),
        } as any);

        return mockContext as ExecutionContext;
    };

    it('should be defined', () => {
        expect(guard).toBeDefined();
    });

    describe('canActivate', () => {
        it('should return true when no roles are required', async () => {
            mockReflector.getAllAndOverride.mockReturnValue(undefined);
            const context = createMockExecutionContext({ email: 'test@example.com' });

            const result = await guard.canActivate(context);

            expect(result).toBe(true);
            expect(mockRoleService.hasAnyRole).not.toHaveBeenCalled();
        });

        it('should return true when user has required role', async () => {
            mockReflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
            mockRoleService.hasAnyRole.mockResolvedValue(true);
            const context = createMockExecutionContext({
                email: 'admin@example.com',
            });

            const result = await guard.canActivate(context);

            expect(result).toBe(true);
            expect(mockRoleService.hasAnyRole).toHaveBeenCalledWith(
                'admin@example.com',
                [UserRole.ADMIN],
            );
        });

        it('should throw ForbiddenError when user is not authenticated', async () => {
            mockReflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
            const context = createMockExecutionContext(null);

            await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenError);
            await expect(guard.canActivate(context)).rejects.toThrow(
                'User not authenticated',
            );
        });

        it('should throw ForbiddenError when user has no email', async () => {
            mockReflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
            const context = createMockExecutionContext({ id: '123' });

            await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenError);
            await expect(guard.canActivate(context)).rejects.toThrow(
                'User not authenticated',
            );
        });

        it('should throw ForbiddenError when user does not have required role', async () => {
            mockReflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
            mockRoleService.hasAnyRole.mockResolvedValue(false);
            const context = createMockExecutionContext({
                email: 'user@example.com',
            });

            await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenError);
            await expect(guard.canActivate(context)).rejects.toThrow(
                'Insufficient permissions',
            );
        });

        it('should check for multiple required roles', async () => {
            mockReflector.getAllAndOverride.mockReturnValue([
                UserRole.ADMIN,
                UserRole.SUPERADMIN,
            ]);
            mockRoleService.hasAnyRole.mockResolvedValue(true);
            const context = createMockExecutionContext({
                email: 'admin@example.com',
            });

            const result = await guard.canActivate(context);

            expect(result).toBe(true);
            expect(mockRoleService.hasAnyRole).toHaveBeenCalledWith(
                'admin@example.com',
                [UserRole.ADMIN, UserRole.SUPERADMIN],
            );
        });

        it('should use reflector to get roles from handler and class', async () => {
            const context = createMockExecutionContext({
                email: 'test@example.com',
            });
            mockReflector.getAllAndOverride.mockReturnValue([UserRole.USER]);
            mockRoleService.hasAnyRole.mockResolvedValue(true);

            await guard.canActivate(context);

            expect(mockReflector.getAllAndOverride).toHaveBeenCalledWith('roles', [
                context.getHandler(),
                context.getClass(),
            ]);
        });
    });
});

