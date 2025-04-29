import { Button, Flex, Title } from '@mantine/core';
import { LeagueFormDrawer } from '@/components/@lib/forms/LeagueFormDrawer';
import { LeaguesTable } from '@/components/@lib/tables/LeaguesTable';
import { useLeague } from '@/store/useLeague';

export function Leagues() {
  const setOpenDrawer = useLeague((e) => e.setOpenDrawer);
  const setDrawerType = useLeague((e) => e.setDrawerType);

  const onAdd = () => {
    setOpenDrawer(true);
    setDrawerType('create');
  };

  return (
    <>
      <LeagueFormDrawer />

      <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
        <Title order={3}>Leagues</Title>
        <Button onClick={onAdd}>Add</Button>
      </Flex>

      <LeaguesTable />
    </>
  );
}
