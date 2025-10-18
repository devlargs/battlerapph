import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '../../../../types/user-roles.type';
import { User } from '../../../user/user.model';
import { RoleService } from '../role.service';

describe('RoleService', () => {
    let service: RoleService;
    let mockUserModel: any;

    beforeEach(async () => {
        mockUserModel = {
            findOne: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RoleService,
                {
                    provide: getModelToken(User.name),
                    useValue: mockUserModel,
                },
            ],
        }).compile();

        service = module.get<RoleService>(RoleService);
        jest.clearAllMocks();
    });

    describe('getUserRoleByEmail', () => {
        it('should return user role when user exists', async () => {
            const mockUser = {
                role: UserRole.USER,
            };
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(mockUser),
                }),
            });

            const result = await service.getUserRoleByEmail('test@example.com');

            expect(mockUserModel.findOne).toHaveBeenCalledWith({
                emailAddress: 'test@example.com',
            });
            expect(result).toBe(UserRole.USER);
        });

        it('should return null when user does not exist', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(null),
                }),
            });

            const result = await service.getUserRoleByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });

        it('should return null when user has no role', async () => {
            const mockUser = {};
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(mockUser),
                }),
            });

            const result = await service.getUserRoleByEmail('test@example.com');

            expect(result).toBeNull();
        });
    });

    describe('hasRole', () => {
        it('should return true when user has USER role and USER is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.USER }),
                }),
            });

            const result = await service.hasRole('test@example.com', UserRole.USER);

            expect(result).toBe(true);
        });

        it('should return true when user has ADMIN role and USER is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.hasRole('test@example.com', UserRole.USER);

            expect(result).toBe(true);
        });

        it('should return true when user has ADMIN role and ADMIN is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.hasRole('test@example.com', UserRole.ADMIN);

            expect(result).toBe(true);
        });

        it('should return true when user has SUPERADMIN role and ADMIN is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.SUPERADMIN }),
                }),
            });

            const result = await service.hasRole('test@example.com', UserRole.ADMIN);

            expect(result).toBe(true);
        });

        it('should return true when user has SUPERADMIN role and SUPERADMIN is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.SUPERADMIN }),
                }),
            });

            const result = await service.hasRole(
                'test@example.com',
                UserRole.SUPERADMIN,
            );

            expect(result).toBe(true);
        });

        it('should return false when user has USER role and ADMIN is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.USER }),
                }),
            });

            const result = await service.hasRole('test@example.com', UserRole.ADMIN);

            expect(result).toBe(false);
        });

        it('should return false when user has USER role and SUPERADMIN is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.USER }),
                }),
            });

            const result = await service.hasRole(
                'test@example.com',
                UserRole.SUPERADMIN,
            );

            expect(result).toBe(false);
        });

        it('should return false when user has ADMIN role and SUPERADMIN is required', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.hasRole(
                'test@example.com',
                UserRole.SUPERADMIN,
            );

            expect(result).toBe(false);
        });

        it('should return false when user does not exist', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(null),
                }),
            });

            const result = await service.hasRole('test@example.com', UserRole.USER);

            expect(result).toBe(false);
        });
    });

    describe('hasAnyRole', () => {
        it('should return true when user has one of the required roles', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.hasAnyRole('test@example.com', [
                UserRole.ADMIN,
                UserRole.SUPERADMIN,
            ]);

            expect(result).toBe(true);
        });

        it('should return false when user does not have any of the required roles', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.USER }),
                }),
            });

            const result = await service.hasAnyRole('test@example.com', [
                UserRole.ADMIN,
                UserRole.SUPERADMIN,
            ]);

            expect(result).toBe(false);
        });

        it('should return false when user does not exist', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue(null),
                }),
            });

            const result = await service.hasAnyRole('test@example.com', [
                UserRole.USER,
            ]);

            expect(result).toBe(false);
        });
    });

    describe('isSuperAdmin', () => {
        it('should return true when user is superadmin', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.SUPERADMIN }),
                }),
            });

            const result = await service.isSuperAdmin('test@example.com');

            expect(result).toBe(true);
        });

        it('should return false when user is not superadmin', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.isSuperAdmin('test@example.com');

            expect(result).toBe(false);
        });
    });

    describe('isAdmin', () => {
        it('should return true when user is admin', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.isAdmin('test@example.com');

            expect(result).toBe(true);
        });

        it('should return true when user is superadmin', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.SUPERADMIN }),
                }),
            });

            const result = await service.isAdmin('test@example.com');

            expect(result).toBe(true);
        });

        it('should return false when user is not admin', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.USER }),
                }),
            });

            const result = await service.isAdmin('test@example.com');

            expect(result).toBe(false);
        });
    });

    describe('isUser', () => {
        it('should return true when user has user role', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.USER }),
                }),
            });

            const result = await service.isUser('test@example.com');

            expect(result).toBe(true);
        });

        it('should return true when user has admin role', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.ADMIN }),
                }),
            });

            const result = await service.isUser('test@example.com');

            expect(result).toBe(true);
        });

        it('should return true when user has superadmin role', async () => {
            mockUserModel.findOne.mockReturnValue({
                select: jest.fn().mockReturnValue({
                    exec: jest.fn().mockResolvedValue({ role: UserRole.SUPERADMIN }),
                }),
            });

            const result = await service.isUser('test@example.com');

            expect(result).toBe(true);
        });
    });
});

