import { Button, Flex, Title } from '@mantine/core';
import { UserFormDrawer } from '@/components/@lib/forms/UserFormDrawer';
import { UsersTable } from '@/components/@lib/tables/UsersTable';
import { useUser } from '@/store/useUser';

export function Users() {
  const setOpenDrawer = useUser((e) => e.setOpenDrawer);
  const setDrawerType = useUser((e) => e.setDrawerType);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <UserFormDrawer />

      <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
        <Title order={3}>Users</Title>
        <Button onClick={onAdd}>Add</Button>
      </Flex>

      <UsersTable />
    </>
  );
}
