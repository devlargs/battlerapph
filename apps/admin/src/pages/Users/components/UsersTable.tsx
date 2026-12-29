import { useState } from 'react';
import { Badge, Box, Button, Group, Loader } from '@mantine/core';
import { useDeleteUser, useSetUserBlocked, useUsersQuery, type User } from '@/api/users';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import { useCurrentUserRole, useLoginStore } from '@/pages/Auth/store/useLogin';
import { confirmDelete } from '@/utils/confirmDelete';
import { getRoleColor, Roles } from '@/utils/getRoleColor';
import { useUser } from '../store/useUser';
import { confirmBlock } from './confirmBlock';
import { SetPasswordModal } from './SetPasswordModal';

export function UsersTable() {
  const setOpenDrawer = useUser((e) => e.setOpenDrawer);
  const setDrawerType = useUser((e) => e.setDrawerType);
  const setUpdateUserFormValues = useUser((e) => e.setUpdateUserFormValues);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [passwordUser, setPasswordUser] = useState<User | null>(null);
  const currentUser = useLoginStore((e) => e.currentUser);
  const currentUserRole = useCurrentUserRole() ?? 'user';

  const { data, isLoading } = useUsersQuery({ page, limit });
  const { mutateAsync: deleteMutation } = useDeleteUser();
  const { mutateAsync: setBlocked } = useSetUserBlocked();

  const users = data?.items ?? [];
  const pageInfo = data?.pageInfo;

  const onNextPage = () => {
    if (pageInfo?.hasNextPage) {
      setPage(page + 1);
    }
  };

  const onPrevPage = () => {
    if (pageInfo?.hasPreviousPage) {
      setPage(page - 1);
    }
  };

  const onUpdate = (user: User) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateUserFormValues({
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      emailAddress: user.emailAddress,
      role: user.role,
    });
  };

  const columns: Column<User>[] = [
    { title: 'Email Address', accessor: 'emailAddress' },
    { title: 'Username', accessor: 'username' },
    { title: 'First Name', accessor: 'firstName' },
    { title: 'Last Name', accessor: 'lastName' },
    {
      title: 'Role',
      accessor: 'role',
      render: (row) => (
        <Group gap="xs" wrap="nowrap">
          <Badge size="sm" miw="max-content" color={getRoleColor(row.role as Roles)}>
            {row.role}
          </Badge>
          {row.blockedAt && (
            <Badge size="sm" miw="max-content" color="red" variant="outline">
              Blocked
            </Badge>
          )}
        </Group>
      ),
    },
    {
      title: 'Image',
      accessor: 'image',
      render: (row) => (row.image ? <ImageCardHover src={row.image} /> : null),
    },
    {
      title: 'Actions',
      accessor: 'actions',
      render: (row) => {
        if (row.role === 'superadmin' && currentUserRole !== 'superadmin') {
          return null;
        }

        // Admins may set the password of and block only `user` accounts; superadmins
        // any. Nobody blocks themselves.
        const canManage = currentUserRole === 'superadmin' || row.role === 'user';
        const canBlock = canManage && currentUser?.id !== row.id;

        return (
          <Box display="flex" style={{ gap: '0.5rem' }}>
            {currentUser?.id !== row.id && (
              <Button
                size="compact-xs"
                color="red"
                onClick={() => confirmDelete({ name: 'User', id: row.id, deleteMutation })}
              >
                Delete
              </Button>
            )}
            <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
              Update
            </Button>
            {canManage && (
              <Button size="compact-xs" color="blue" onClick={() => setPasswordUser(row)}>
                Set password
              </Button>
            )}
            {canBlock && (
              <Button
                size="compact-xs"
                color={row.blockedAt ? 'gray' : 'red'}
                variant="outline"
                onClick={() => confirmBlock(row, setBlocked)}
              >
                {row.blockedAt ? 'Unblock' : 'Block'}
              </Button>
            )}
          </Box>
        );
      },
    },
  ];

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <>
      <SetPasswordModal user={passwordUser} onClose={() => setPasswordUser(null)} />
      <PaginatedTable
        columns={columns}
        data={users}
        pageInfo={pageInfo}
        isLoading={isLoading}
        limit={limit}
        onRowsPerPageChange={(e) => {
          if (e) {
            setPage(1);
            setLimit(+e);
          }
        }}
        onNextPage={onNextPage}
        onPrevPage={onPrevPage}
        emptyMessage="No users found."
        useLegacyPagination
      />
    </>
  );
}
