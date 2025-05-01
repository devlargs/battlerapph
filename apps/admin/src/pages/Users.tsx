import { UserFormDrawer } from '@/components/@lib/forms/UserFormDrawer';
import { UsersTable } from '@/components/@lib/tables/UsersTable';
import { PageHeader } from '@/components/PageHeader/PageHeader';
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
      <PageHeader onAdd={onAdd} title="Users" />
      <UsersTable />
    </>
  );
}
