import { Button, Drawer, Flex, TextInput } from '@mantine/core';
import { useCreateLeagueMutation, useGetAllLeaguesQuery } from '@/graphql/generated/types';
import { handleGraphQLError } from '@/utils/handleGraphqlError';
import { queryClient } from '@/utils/queryClient';
import { showSuccessToast } from '@/utils/showSuccessToast';

type CreateLeagueFormProps = {
  opened: boolean;
  close: () => void;
};

export function LeagueForm({ opened, close }: CreateLeagueFormProps) {
  const { mutateAsync } = useCreateLeagueMutation();
  const queryKey = useGetAllLeaguesQuery.getKey();

  const createLeague = async () => {
    try {
      // TODO: add tanstack form
      const data = await mutateAsync({
        input: {
          name: `Fliptop ${new Date().getMilliseconds()}`,
          facebook: 'https://facebook.com',
          twitter: 'https://twitter.com',
          instagram: 'https://instagram.com',
          website: 'https://website.com',
        },
      });

      if (data.createLeague._id) {
        queryClient.invalidateQueries({ queryKey });
        showSuccessToast('League created successfully');
        close();
      }
    } catch (ex) {
      handleGraphQLError(ex);
    }
  };

  return (
    <Drawer opened={opened} onClose={close} title="Create League" position="right">
      <Flex direction="column" gap="md">
        <TextInput label="Name" required description="" />
        <TextInput label="Facebook" description="" />
        <TextInput label="Twitter" description="" />
        <TextInput label="Instagram" description="" />
        <TextInput label="Website" description="" />

        <Button onClick={createLeague}>Add</Button>
      </Flex>
    </Drawer>
  );
}
