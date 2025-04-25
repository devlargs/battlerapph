import { Button, Flex, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { CreateLeagueForm } from '@/components/@lib/forms/CreateLeagueForm';
import { LeaguesTable } from '@/components/@lib/tables/LeaguesTable';
import { useGetAllLeaguesQuery } from '@/graphql/generated/types';

export function Leagues() {
  const { data } = useGetAllLeaguesQuery();
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <CreateLeagueForm opened={opened} close={close} />
      <Flex gap="md" justify="space-between" align="center" direction="row" wrap="wrap">
        <Title order={3}>Leagues</Title>
        <Button onClick={open}>Add</Button>
      </Flex>

      <LeaguesTable />
    </>
  );
}
