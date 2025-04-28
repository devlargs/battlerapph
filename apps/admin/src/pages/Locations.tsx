import { Button, Flex, Title } from '@mantine/core';
import { LocationFormDrawer } from '@/components/@lib/forms/LocationFormDrawer';
import { LocationsTable } from '@/components/@lib/tables/LocationsTable';
import { useLocation } from '@/store/useLocation';

export function Locations() {
  const setOpenDrawer = useLocation((e) => e.setOpenDrawer);
  const setDrawerType = useLocation((e) => e.setDrawerType);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <LocationFormDrawer />

      <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
        <Title order={3}>Locations</Title>
        <Button onClick={onAdd}>Add</Button>
      </Flex>

      <LocationsTable />
    </>
  );
}
