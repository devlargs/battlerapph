import { Button, Drawer, Flex, TextInput } from '@mantine/core';

type CreateLeagueFormProps = {
  opened: boolean;
  close: () => void;
};

export function CreateLeagueForm({ opened, close }: CreateLeagueFormProps) {
  return (
    <Drawer opened={opened} onClose={close} title="Create League" position="right">
      <Flex direction="column" gap="md">
        <TextInput
          label="Input label"
          description="Input description"
          placeholder="Input placeholder"
        />
        <TextInput
          label="Input label"
          description="Input description"
          placeholder="Input placeholder"
        />
        <TextInput
          label="Input label"
          description="Input description"
          placeholder="Input placeholder"
        />

        <Button>Create</Button>
      </Flex>
    </Drawer>
  );
}
