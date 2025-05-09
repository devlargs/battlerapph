import { Button, Flex, Loader, Text } from '@mantine/core';
import { ContextModalProps } from '@mantine/modals';

interface ConfirmDeleteModalProps {
  title: string;
  loading: boolean;
  description: string;
  onConfirm: () => void;
}

export const ConfirmDeleteModal = ({
  context,
  id,
  innerProps,
}: ContextModalProps<ConfirmDeleteModalProps>) => (
  <>
    <Text size="sm">{innerProps.title}</Text>
    <Text>{innerProps.description}</Text>
    <Flex gap="md" justify="flex-end">
      <Button
        mt="md"
        disabled={innerProps.loading}
        onClick={() => context.closeModal(id)}
        bg="gray"
      >
        Discard
      </Button>
      <Button mt="md" disabled={innerProps.loading} onClick={innerProps.onConfirm} bg="red">
        {innerProps.loading ? <Loader size={16} color="white" /> : 'Delete'}
      </Button>
    </Flex>
  </>
);
