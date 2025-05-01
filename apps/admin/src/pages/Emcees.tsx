import { Button, Flex, Title } from '@mantine/core';
import { EmceeFormDrawer } from '@/components/@lib/forms/EmceeFormDrawer';
import { EmceesTable } from '@/components/@lib/tables/EmceesTable';
import { useEmcee } from '@/store/useEmcee';

export function Emcees() {
  const setOpenDrawer = useEmcee((e) => e.setOpenDrawer);
  const setDrawerType = useEmcee((e) => e.setDrawerType);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <EmceeFormDrawer />

      <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
        <Title order={3}>Emcees</Title>
        <Button onClick={onAdd}>Add</Button>
      </Flex>

      <EmceesTable />
    </>
  );
}
