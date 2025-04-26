import { Button, Flex, Title } from '@mantine/core';
import { LeagueForm } from '@/components/@lib/forms/LeagueForm';
import { LeaguesTable } from '@/components/@lib/tables/LeaguesTable';
import { useLeague } from '@/store/useLeague';

export function Leagues() {
  const open = useLeague((e) => e.openDrawer);
  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <LeagueForm opened={open} close={() => setOpenDrawer(false)} />
      <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
        <Title order={3}>Leagues</Title>
        <Button onClick={onAdd}>Add</Button>
      </Flex>

      <LeaguesTable />
    </>
  );
}
