export type Roles = 'superadmin' | 'admin' | 'user';

export const getRoleColor = (role: Roles) => {
  switch (role) {
    case 'superadmin':
      return 'green';
    case 'admin':
      return 'blue';
    default:
      return 'gray';
  }
};
