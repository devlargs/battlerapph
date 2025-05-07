import { useState } from 'react';
import { Badge, Box, Button, Loader, Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { ImageCardHover } from '@/components/ImageCardHover/ImageCardHover';
import { Column, PaginatedTable } from '@/components/Table/Table';
import {
  GetAllUsersQuery,
  useDeleteUserMutation,
  useGetAllUsersQuery,
} from '@/graphql/generated/types';
import { useLoginStore } from '@/store/useLogin';
import { UpdateUserFormInput, useUser } from '@/store/useUser';
import { getRoleColor, Roles } from '@/utils/getRoleColor';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

type UserNode = NonNullable<NonNullable<GetAllUsersQuery['users']>['edges'][number]['node']>;

export function UsersTable() {
  const setOpenDrawer = useUser((e) => e.setOpenDrawer);
  const setDrawerType = useUser((e) => e.setDrawerType);
  const setUpdateUserFormValues = useUser((e) => e.setUpdateUserFormValues);
  const [limit, setLimit] = useState(10);
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);
  const currentUser = useLoginStore((e) => e.currentUser);

  const queryKey = useGetAllUsersQuery.getKey();

  const paginationParams = beforeCursor
    ? { last: limit, before: beforeCursor }
    : { first: limit, ...(afterCursor ? { after: afterCursor } : {}) };

  const { data, isLoading } = useGetAllUsersQuery({
    filterInput: paginationParams,
  });

  const onNextPage = () => {
    if (pageInfo?.hasNextPage && pageInfo.endCursor) {
      setBeforeCursor(null);
      setAfterCursor(pageInfo.endCursor);
    }
  };

  const onPrevPage = () => {
    if (pageInfo?.hasPreviousPage && pageInfo.startCursor) {
      setAfterCursor(null);
      setBeforeCursor(pageInfo.startCursor);
    }
  };

  const { mutateAsync } = useDeleteUserMutation();

  const users = data?.users ? data?.users.edges.map((q) => q.node) : [];
  const pageInfo = data?.users.pageInfo;

  const openDeleteUserModal = (id: string) => {
    modals.openConfirmModal({
      title: 'Delete User',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete this user? This action is destructive and irreversible.
        </Text>
      ),
      labels: { confirm: 'Confirm', cancel: 'Discard' },
      confirmProps: { color: 'red' },
      closeOnConfirm: false,
      onConfirm: async () => {
        try {
          const data = await mutateAsync({
            id,
          });

          if (data.deleteUser) {
            queryClient.invalidateQueries({ queryKey });
            showSuccessToast('User deleted successfully');
            modals.closeAll();
          }
        } catch (ex) {
          handleGraphQLError(ex);
        }
      },
    });
  };

  const onUpdate = (user: Omit<UpdateUserFormInput, 'updatedBy'>) => {
    setOpenDrawer(true);
    setDrawerType('update');
    setUpdateUserFormValues(user);
  };

  const columns: Column<UserNode>[] = [
    { title: 'Email Address', accessor: 'emailAddress' },
    { title: 'Username', accessor: 'username' },
    { title: 'First Name', accessor: 'firstName' },
    { title: 'Last Name', accessor: 'lastName' },
    {
      title: 'Role',
      accessor: 'role',
      render: (row) => (
        <Badge size="sm" color={getRoleColor(row.role as Roles)}>
          {row.role}
        </Badge>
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
        if (row.role === 'superadmin' && currentUser?.role !== 'superadmin') {
          return null;
        }

        return (
          <Box display="flex" style={{ gap: '0.5rem' }}>
            <Button size="compact-xs" color="red" onClick={() => openDeleteUserModal(row._id)}>
              Delete
            </Button>
            <Button size="compact-xs" color="yellow" onClick={() => onUpdate(row)}>
              Update
            </Button>
          </Box>
        );
      },
    },
  ];

  if (isLoading) {
    return <Loader mt="md" size="sm" />;
  }

  return (
    <PaginatedTable
      columns={columns}
      data={users}
      pageInfo={pageInfo}
      isLoading={isLoading}
      limit={limit}
      onRowsPerPageChange={(e) => {
        if (e) {
          setAfterCursor(null);
          setBeforeCursor(null);
          setLimit(+e);
        }
      }}
      onNextPage={onNextPage}
      onPrevPage={onPrevPage}
      emptyMessage="No users found."
    />
  );
}
