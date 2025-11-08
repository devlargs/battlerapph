import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../../types/user-roles.type';
import { ROLES_KEY, Roles } from '../roles.decorator';

describe('Roles Decorator', () => {
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
  });

  describe('ROLES_KEY', () => {
    it('should have correct metadata key', () => {
      expect(ROLES_KEY).toBe('roles');
    });
  });

  describe('Roles', () => {
    it('should set metadata with single role', () => {
      class TestClass {
        @Roles(UserRole.ADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([UserRole.ADMIN]);
    });

    it('should set metadata with multiple roles', () => {
      class TestClass {
        @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([UserRole.ADMIN, UserRole.SUPERADMIN]);
    });

    it('should set metadata with all roles', () => {
      class TestClass {
        @Roles(UserRole.ADMIN, UserRole.SUPERADMIN, UserRole.USER)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([
        UserRole.ADMIN,
        UserRole.SUPERADMIN,
        UserRole.USER,
      ]);
    });

    it('should set metadata on class', () => {
      @Roles(UserRole.ADMIN)
      class TestClass {}

      const roles = reflector.get<UserRole[]>(ROLES_KEY, TestClass);

      expect(roles).toEqual([UserRole.ADMIN]);
    });

    it('should set metadata with USER role', () => {
      class TestClass {
        @Roles(UserRole.USER)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([UserRole.USER]);
    });

    it('should set empty array when called with no roles', () => {
      class TestClass {
        @Roles()
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([]);
    });

    it('should allow SUPERADMIN role', () => {
      class TestClass {
        @Roles(UserRole.SUPERADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([UserRole.SUPERADMIN]);
    });

    it('should maintain order of roles', () => {
      class TestClass {
        @Roles(UserRole.USER, UserRole.ADMIN, UserRole.SUPERADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles[0]).toBe(UserRole.USER);
      expect(roles[1]).toBe(UserRole.ADMIN);
      expect(roles[2]).toBe(UserRole.SUPERADMIN);
    });

    it('should work with multiple methods in same class', () => {
      class TestClass {
        @Roles(UserRole.ADMIN)
        adminMethod() {}

        @Roles(UserRole.USER)
        userMethod() {}
      }

      const adminRoles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.adminMethod,
      );
      const userRoles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.userMethod,
      );

      expect(adminRoles).toEqual([UserRole.ADMIN]);
      expect(userRoles).toEqual([UserRole.USER]);
    });

    it('should not interfere with other metadata', () => {
      const OTHER_KEY = 'other_key';

      class TestClass {
        @Roles(UserRole.ADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );
      const other = reflector.get<string>(
        OTHER_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([UserRole.ADMIN]);
      expect(other).toBeUndefined();
    });

    it('should return array type', () => {
      class TestClass {
        @Roles(UserRole.ADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(Array.isArray(roles)).toBe(true);
    });

    it('should allow duplicate roles', () => {
      class TestClass {
        @Roles(UserRole.ADMIN, UserRole.ADMIN)
        testMethod() {}
      }

      const roles = reflector.get<UserRole[]>(
        ROLES_KEY,
        TestClass.prototype.testMethod,
      );

      expect(roles).toEqual([UserRole.ADMIN, UserRole.ADMIN]);
      expect(roles.length).toBe(2);
    });
  });
});
